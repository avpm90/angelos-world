// Barueri (hometown): o que acontece em cada lugar. Ver roteiro-animacoes.md.
import * as THREE from 'three';
import { createPerson, LOOKS } from '../person.js';
import { buildHome, buildMill, buildSchool, buildProps, buildHorse, buildHeart, buildSUV } from './build.js';
import { groundY, walkable } from '../world/map.js';
import { angleLerp, mat } from '../util.js';
import { sfx } from '../audio/audio.js';

const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// bonequinho que anda em linha reta até um ponto
export function npc(scene, look, x, z) {
  const person = createPerson(look);
  scene.add(person.root);
  const n = {
    person, x, z, heading: 0, going: 0, scale: 1,
    moveTo(tx, tz, speed, dt) {
      const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
      if (d < .04) return true;
      const s = Math.min(d, speed * dt); n.x += dx / d * s; n.z += dz / d * s;
      n.face(Math.atan2(dx, dz), dt); n.going = speed / 4.2;
      return false;
    },
    face(a, dt, k = 12) { n.heading = angleLerp(n.heading, a, 1 - Math.exp(-k * dt)); },
    faceTo(p, dt) { n.face(Math.atan2(p.x - n.x, p.z - n.z), dt); },
    headPos: new THREE.Vector3(),
    update(dt) {
      person.root.visible = n.scale > .02;
      person.root.position.set(n.x, groundY(n.x, n.z) + (n.lift || 0), n.z);
      person.root.rotation.order = 'YXZ'; person.root.rotation.y = n.heading; person.root.rotation.x = n.tilt || 0;
      person.root.scale.setScalar((look.scale || 1) * Math.max(n.scale, .001));
      person.update(dt, n.going); n.going = 0;
      n.headPos.set(n.x, groundY(n.x, n.z) + 1.18 * (look.scale || 1), n.z);
    },
  };
  return n;
}

export function setupBarueri({ scene, ui, player }) {
  const home = buildHome(scene), mill = buildMill(scene), school = buildSchool(scene), props = buildProps(scene);
  ui.label('Bus Stop · wait here for Rio', props.busLabel, { range: 8 });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  /* ================= Família: abraço de quatro + coração; depois "bye bye" ================= */
  const spots = [{ x: 47.45, z: 70.6 }, { x: 48.4, z: 70.5 }, { x: 49.35, z: 70.6 }];
  const fam = [
    { n: npc(scene, LOOKS.mom, spots[0].x, spots[0].z), bye: 'Bye bye!', hug: [-.43, .04], exit: [{ x: 46.4, z: 70.35 }, { x: 45.6, z: 70.2 }, { x: 45.6, z: 69.7 }] },   // volta para casa
    { n: npc(scene, LOOKS.dad, spots[1].x, spots[1].z), bye: 'Bye bye!', hug: [.43, .04], exit: [{ x: 54, z: 70.9 }, { x: 54, z: 69.1 }] },                               // vai para a madeireira
    { n: npc(scene, LOOKS.sister, spots[2].x, spots[2].z), bye: 'Bye bye!', hug: [0, -.44], exit: [{ x: 48, z: 72.6 }], car: true },                                    // SUV para o aeroporto (mora nos EUA)
  ];
  const suv = buildSUV(); suv.visible = false; scene.add(suv);
  // mala de viagem da irmã, com adesivo da bandeira dos EUA: ela puxa até o carro e a mala vai no bagageiro
  const bag = () => {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(.3, .44, .18), mat('#e45d8f')); body.position.y = .3; body.castShadow = true; b.add(body);
    for (const y of [.18, .42]) { const st = new THREE.Mesh(new THREE.BoxGeometry(.31, .03, .19), mat('#b93f6e')); st.position.y = y; b.add(st); }
    for (const x of [-.09, .09]) { const h = new THREE.Mesh(new THREE.BoxGeometry(.02, .3, .02), mat('#4a5261')); h.position.set(x, .66, -.06); b.add(h); const w = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .04, 10), mat('#22252c')); w.rotation.z = Math.PI / 2; w.position.set(x * 1.3, .045, 0); b.add(w); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(.22, .03, .03), mat('#4a5261')); top.position.set(0, .81, -.06); b.add(top);
    // adesivo: listras vermelhas e brancas com o cantinho azul
    const flag = new THREE.Group(); flag.position.set(0, .31, .092);
    for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.2, .026, .006), mat(i % 2 ? '#ffffff' : '#c8102e')); l.position.y = .052 - i * .026; flag.add(l); }
    const canton = new THREE.Mesh(new THREE.BoxGeometry(.085, .078, .008), mat('#1f3f8a')); canton.position.set(-.058, .026, .001); flag.add(canton);
    for (const [x, y] of [[-.08, .045], [-.04, .045], [-.06, .022], [-.08, .003], [-.04, .003]]) { const st = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, .01), mat('#ffffff')); st.position.set(x, y, .002); flag.add(st); }
    b.add(flag);
    return b;
  };
  const sis = fam[2], pull = bag(); pull.position.set(.3, 0, -.32); pull.rotation.set(-.3, .2, 0); pull.visible = false; sis.n.person.root.add(pull);
  const rack = bag(); rack.rotation.set(Math.PI / 2, 0, Math.PI / 2); rack.position.set(0, 1.2, -.42); rack.visible = false; suv.add(rack);
  const suvOut = [{ x: 59.5, z: 73.55 }, { x: 59.5, z: 54 }];
  let cs = 'off', ct = 0, cv = 0, cleg = 0;
  const suvTop = new THREE.Vector3();
  const famCenter = { x: 48.4, z: 70.55 };
  const heart = buildHeart(); heart.visible = false; scene.add(heart);
  const minis = Array.from({ length: 7 }, () => { const m = buildHeart(); m.visible = false; scene.add(m); return { m, vx: 0, vy: 0, vz: 0 }; });
  // coraçãozinho de convite em cima da família
  const invite = buildHeart(); invite.scale.setScalar(.22); scene.add(invite);
  let fs = 'idle', ft = 0, hugAt = null, heartOn = false, hs = 0;
  const [mom, dad] = fam;
  const DOOR = { x: 45.6, z: 69.7 }, MOMSPOT = { x: 46.3, z: 70.7 }, DAD = { x: 52.9, z: 70.2 };
  let mstate = 'home', mtt = 0, ms2 = 'off', dtt = 0, away = false;
  // visita da Maira (SUV branco): chega pela rua, ela desce, fala e vai embora
  const VSTOP = { x: 48.6, z: 73.55 }, VIN = [{ x: 59.5, z: 54 }, { x: 59.5, z: 73.55 }, VSTOP], VOUT = [{ x: 59.5, z: 73.55 }, { x: 59.5, z: 54 }];
  let vs = 'off', vleg = 0, vt = 0, vbubble = null;
  const vheart = buildHeart(); vheart.visible = false; scene.add(vheart);
  const vdrive = (tx, tz, max, dt) => {
    const dx = tx - suv.position.x, dz = tz - suv.position.z, d = Math.hypot(dx, dz);
    cv += (Math.min(max, Math.max(1.2, d * 2.2)) - cv) * Math.min(1, dt * 3);
    const st = Math.min(d, cv * dt); if (d > 0) { suv.position.x += dx / d * st; suv.position.z += dz / d * st; suv.rotation.y = angleLerp(suv.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 6)); }
    for (const w of suv.userData.wheels) w.rotation.x += st / .21;
    return d < .05;
  };
  // visita da Maira: chega de SUV, a mãe sai e abraça, as duas entram em casa. Depois de 4 cliques na casa,
  // saem, se despedem e a Maira vai embora de SUV para os EUA (e não volta mais)
  const MEET_M = { x: 47.5, z: 70.7 }, MEET_MOM = { x: 46.7, z: 70.7 };
  let hugT = -1, visitHug = null;
  let knocks = 0, visited = false, suvBack = false, outLeg = 0, suvGone = false;
  function visitStep(dt, t, cam) {
    vt += dt;
    const heartOver = (x, z) => { vheart.visible = true; const k = Math.min(1, vt * 4); vheart.scale.setScalar(.22 * k + Math.sin(vt * 8) * .01); vheart.position.set(x, 1.7 + Math.sin(vt * 3) * .05, z); vheart.quaternion.copy(cam.quaternion); };
    if (vs === 'in') { if (vdrive(VIN[vleg].x, VIN[vleg].z, 6, dt) && ++vleg >= VIN.length) { vs = 'stop'; vt = 0; sfx.honk(); } }
    else if (vs === 'stop' && vt > .5) { vs = 'walk'; sis.n.x = VSTOP.x; sis.n.z = VSTOP.z - .7; sis.n.scale = .05; sfx.pop(); mstate = 'visit'; mom.n.x = DOOR.x; mom.n.z = DOOR.z; mom.n.scale = .05; outLeg = 0; suvGone = false; }
    else if (vs === 'walk') {
      sis.n.scale = Math.min(1, sis.n.scale + dt * 5); mom.n.scale = Math.min(1, mom.n.scale + dt * 5);
      const a1 = sis.n.moveTo(MEET_M.x, MEET_M.z, 1.8, dt), a2 = mom.n.moveTo(MEET_MOM.x, MEET_MOM.z, 1.6, dt);
      if (a1 && a2) { vs = 'hug'; vt = 0; sis.n.person.pose = mom.n.person.pose = 'hug'; sfx.heart(); vbubble = ui.bubble('The book is on the table', () => sis.n.headPos, { hold: 2.4, speed: 17, onChar: () => sfx.blip(1200), lift: 30 }); }
    }
    else if (vs === 'hug') {
      sis.n.faceTo(mom.n, dt); mom.n.faceTo(sis.n, dt); heartOver((sis.n.x + mom.n.x) / 2, sis.n.z);
      if (vt > 3.2 && !ui.items.includes(vbubble)) { vs = 'goIn'; vt = 0; sis.n.person.pose = mom.n.person.pose = 'none'; vheart.visible = false; cv = 0; }
    }
    else if (vs === 'goIn') {
      // as duas entram em casa; o SUV vai embora vazio
      const a1 = sis.n.moveTo(DOOR.x + .25, DOOR.z, 1.6, dt), a2 = mom.n.moveTo(DOOR.x - .2, DOOR.z, 1.5, dt);
      if (a1) sis.n.scale = Math.max(0, sis.n.scale - dt * 5); if (a2) mom.n.scale = Math.max(0, mom.n.scale - dt * 5);
      if (sis.n.scale === 0 && mom.n.scale === 0 && suvGone) { vs = 'home'; knocks = 0; sfx.pop(); }
    }
    else if (vs === 'callOut') {
      // 4 cliques na casa: as duas saem para a despedida e o SUV volta para buscar a Maira
      sis.n.scale = Math.min(1, sis.n.scale + dt * 5); mom.n.scale = Math.min(1, mom.n.scale + dt * 5);
      sis.n.moveTo(MEET_M.x, MEET_M.z, 1.8, dt); mom.n.moveTo(MEET_MOM.x, MEET_MOM.z, 1.6, dt);
      if (vt > 1.2 && !vbubble) { sis.n.person.pose = mom.n.person.pose = 'wave'; vbubble = ui.bubble('Bye bye! Off to the USA!', () => sis.n.headPos, { hold: 2.2, speed: 0, lift: 30 }); ui.bubble('Bye, honey!', () => mom.n.headPos, { hold: 2.2, speed: 0 }); sfx.bye(); }
      if (suvBack && vdrive(VIN[vleg].x, VIN[vleg].z, 6, dt) && ++vleg >= VIN.length) suvBack = false;
      if (!suvBack && vt > 3.4) { vs = 'board'; vt = 0; sis.n.person.pose = mom.n.person.pose = 'none'; }
    }
    else if (vs === 'board') {
      mom.n.faceTo(sis.n, dt);
      if (sis.n.moveTo(VSTOP.x, VSTOP.z - .7, 1.8, dt)) { sis.n.scale = Math.max(0, sis.n.scale - dt * 5); if (sis.n.scale === 0) { vs = 'leave'; vleg = 0; cv = 0; vt = 0; sfx.honk(); rack.visible = true; } }
    }
    else if (vs === 'leave') {
      if (suv.visible && vdrive(VOUT[vleg].x, VOUT[vleg].z, 7, dt) && ++vleg >= VOUT.length) { suv.visible = false; rack.visible = false; }
      // a mãe volta para dentro
      if (mom.n.moveTo(DOOR.x, DOOR.z, 1.5, dt)) { mom.n.scale = Math.max(0, mom.n.scale - dt * 5); if (mom.n.scale === 0 && !suv.visible) { vs = 'off'; mstate = 'home'; visited = true; } }
    }
    // 1 clique na casa (e nenhum outro logo depois): as duas saem e abraçam o Angelo (e a Tata, se ela estiver junto)
    else if (vs === 'home' && knocks > 0 && knocks < 4 && vt > .9 && suvGone) {
      vs = 'hugOut'; vt = 0; knocks = 0; hugT = -1; sis.n.x = mom.n.x = DOOR.x; sis.n.z = mom.n.z = DOOR.z; sis.n.scale = mom.n.scale = .05; sfx.pop();
    }
    else if (vs === 'hugOut') {
      sis.n.scale = Math.min(1, sis.n.scale + dt * 5); mom.n.scale = Math.min(1, mom.n.scale + dt * 5);
      const tw = family.girl && family.girl.state === 'with' && family.girl.npc.scale === 1;
      const c = hugT < 0 ? { x: player.x, z: player.z } : visitHug;
      const a1 = sis.n.moveTo(c.x - .43, c.z + .04, 2.4, dt), a2 = mom.n.moveTo(c.x + .43, c.z + (tw ? .5 : .04), 2.2, dt);
      if (hugT < 0 && a1 && a2 && !player.moving && !player.path) {
        hugT = 0; visitHug = { x: player.x, z: player.z }; player.hugSpot = visitHug; player.lock(3);
        player.person.pose = 'hug'; sis.n.person.pose = mom.n.person.pose = 'hug'; sfx.heart();
        ui.bubble('Love you guys!', () => sis.n.headPos, { hold: 2, speed: 0, lift: 30 });
      }
      if (hugT >= 0) {
        hugT += dt; player.heading = angleLerp(player.heading, 0, Math.min(1, dt * 10));
        sis.n.faceTo(visitHug, dt); mom.n.faceTo(tw ? { x: visitHug.x, z: visitHug.z + .5 } : visitHug, dt);
        heartOver(visitHug.x, visitHug.z + .2);
        if (hugT > 2.8) { vs = 'hugIn'; vt = 0; player.hugSpot = null; player.person.pose = 'none'; player.locked = 0; sis.n.person.pose = mom.n.person.pose = 'none'; vheart.visible = false; }
      }
    }
    else if (vs === 'hugIn') {
      // voltam para dentro (e a casa aceita cliques de novo)
      const a1 = sis.n.moveTo(DOOR.x + .25, DOOR.z, 1.8, dt), a2 = mom.n.moveTo(DOOR.x - .2, DOOR.z, 1.6, dt);
      if (a1) sis.n.scale = Math.max(0, sis.n.scale - dt * 5); if (a2) mom.n.scale = Math.max(0, mom.n.scale - dt * 5);
      if (sis.n.scale === 0 && mom.n.scale === 0) { vs = 'home'; knocks = 0; }
    }
    // SUV vazio indo embora enquanto as duas entram
    if ((vs === 'goIn' || vs === 'home') && !suvGone) { if (vdrive(VOUT[outLeg].x, VOUT[outLeg].z, 7, dt) && ++outLeg >= VOUT.length) { suv.visible = false; suvGone = true; } }
  }
  const family = {
    // depois do abraço: clique na casa chama a mãe; clique no pai faz ele acenar
    momOut() {
      // com a Maira em casa: cada clique é uma batida na porta; na 4ª as duas saem para a despedida
      if (vs === 'home') { knocks++; vt = 0; sfx.pop(); if (knocks >= 4) { vs = 'callOut'; vt = 0; vbubble = null; sis.n.x = mom.n.x = DOOR.x; sis.n.z = mom.n.z = DOOR.z; sis.n.scale = mom.n.scale = .05; suvBack = true; vleg = 0; cv = 0; suv.visible = true; suv.position.set(VIN[0].x, 0, VIN[0].z - 6); suv.rotation.y = 0; } return; }
      if (fs === 'after' && mstate === 'home') { mstate = 'out'; mom.n.x = DOOR.x; mom.n.z = DOOR.z; mom.n.scale = .05; sfx.pop(); }
    },
    dadWave() { if (fs === 'after' && ms2 === 'stand') { ms2 = 'wave'; dtt = 0; dad.n.person.pose = 'wave'; ui.bubble('Hi, son!', () => dad.n.headPos, { hold: 1.6, speed: 0 }); } },
    visit() { if (visited || fs !== 'after' || vs !== 'off' || cs !== 'off' || mstate !== 'home') return; vs = 'in'; vleg = 0; cv = 0; vt = 0; rack.visible = false; suv.visible = true; suv.position.set(VIN[0].x, 0, VIN[0].z - 6); suv.rotation.y = 0; },
    get state() { return fs; }, get visitState() { return vs; },
    update(dt, t, cam) {
      ft += dt;
      invite.visible = fs === 'idle';
      invite.position.set(famCenter.x, 1.75 + Math.sin(t * 3) * .08, famCenter.z); invite.rotation.y = t * 2;

      if (fs === 'idle') {
        for (const m of fam) { m.n.person.pose = 'none'; if (dist(player, famCenter) < 6) m.n.faceTo(player, dt); else m.n.face(0, dt, 4); }
        if (player.enabled && dist(player, famCenter) < 1.75) { fs = 'hug'; ft = 0; hugAt = { x: player.x, z: player.z }; player.hugSpot = hugAt; heartOn = false; player.lock(3.2); }
      } else if (fs === 'hug') {
        player.heading = angleLerp(player.heading, 0, Math.min(1, dt * 10));
        let all = true;
        for (const m of fam) {
          if (m.n.moveTo(hugAt.x + m.hug[0], hugAt.z + m.hug[1], 3.4, dt)) { m.n.faceTo(hugAt, dt); m.n.person.pose = 'hug'; } else all = false;
        }
        if (all && !heartOn) {
          heartOn = true; hs = ft; player.person.pose = 'hug'; player.lock(2.3); sfx.heart();
          for (const h of minis) { h.m.visible = true; h.m.position.set(hugAt.x, 1.4, hugAt.z); h.vx = (Math.random() - .5) * 2.2; h.vz = (Math.random() - .5) * 1.2; h.vy = 1.6 + Math.random() * 1.4; }
        }
        if (heartOn && ft - hs > 2.2) { fs = 'together'; ft = 0; player.person.pose = 'none'; player.locked = 0; for (const m of fam) m.n.person.pose = 'none'; }
      } else if (fs === 'together') {
        // soltam o abraço e abrem um pouco a roda
        for (const m of fam) { if (m.n.moveTo(hugAt.x + m.hug[0] * 2.3, hugAt.z + m.hug[1] * 2.3, 1.6, dt)) m.n.faceTo(player, dt); }
        if (dist(player, hugAt) > 3.2) {
          fs = 'bye'; ft = 0; sfx.bye(); player.hugSpot = null;
          for (const m of fam) { m.n.person.pose = 'wave'; m.said = false; }
          pull.visible = true; rack.visible = false; sfx.pop();
        }
      } else if (fs === 'bye') {
        fam.forEach((m, i) => {
          m.n.faceTo(player, dt);
          if (!m.said && ft > i * .26) { m.said = true; ui.bubble(m.bye, () => m.n.headPos, { hold: 1.5, speed: 0, lift: [0, 0, 26][i] }); }
        });
        if (ft > 2.1) { fs = 'leaving'; ft = 0; for (const m of fam) { m.n.person.pose = 'none'; m.step = 0; if (m.car) m.exit[0].x = Math.max(44, Math.min(55, m.n.x)); }
          cs = 'in'; cv = 0; suv.visible = true; suv.position.set(37.5, 0, 73.55); suv.rotation.y = Math.PI / 2; }
      } else if (fs === 'leaving') {
        let gone = true;
        for (const m of fam) {
          if (m.step < m.exit.length) { if (m.n.moveTo(m.exit[m.step].x, m.exit[m.step].z, 1.9, dt)) m.step++; gone = false; }
          else if (m.car && cs !== 'wait' && m.n.scale === 1) gone = false;   // espera o SUV encostar
          else if (m.n.scale > 0) { if (m.n.scale === 1) sfx.pop(); m.n.scale = Math.max(0, m.n.scale - dt * 5); gone = false; }
        }
        // SUV: chega, a irmã entra, buzina, "Bye bye!" e segue para o aeroporto
        const drive = (tx, tz, max) => {
          const dx = tx - suv.position.x, dz = tz - suv.position.z, d = Math.hypot(dx, dz);
          cv += (Math.min(max, Math.max(1.2, d * 2.2)) - cv) * Math.min(1, dt * 3);
          const s = Math.min(d, cv * dt); if (d > 0) { suv.position.x += dx / d * s; suv.position.z += dz / d * s; suv.rotation.y = angleLerp(suv.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 6)); }
          for (const w of suv.userData.wheels) w.rotation.x += s / .21;
          return d < .05;
        };
        ct += dt;
        if (cs === 'in' && drive(sis.exit[0].x, 73.55, 6)) cs = 'wait';
        else if (cs === 'wait' && sis.n.scale === 0) { cs = 'board'; ct = 0; sfx.honk(); rack.visible = true; ui.bubble('Bye bye! Off to the USA!', () => suvTop, { hold: 2.2, speed: 0 }); }
        else if (cs === 'board' && ct > 1.2) { cs = 'out'; cleg = 0; cv = 0; }
        else if (cs === 'out' && drive(suvOut[cleg].x, suvOut[cleg].z, 7) && ++cleg >= suvOut.length) { cs = 'off'; suv.visible = false; }
        suvTop.set(suv.position.x, 1.25, suv.position.z);
        // o SUV tem peso: parado, não deixa atravessar; andando, dá um tranco no bonequinho
        if (suv.visible) {
          const a = suv.rotation.y, fx = Math.sin(a), fz = Math.cos(a), rx = player.x - suv.position.x, rz = player.z - suv.position.z;
          const lz = rx * fx + rz * fz, lx = rx * fz - rz * fx, hw = .78, hl = 1.3;
          if (Math.abs(lx) < hw && Math.abs(lz) < hl) {
            let side = lx >= 0 ? 1 : -1;
            if (!walkable(player.x + fz * side * 1.3, player.z - fx * side * 1.3)) side = -side;   // joga para o lado que tem chão
            const moving = (cs === 'in' || cs === 'out') && cv > 1.5;
            if (moving && player.hop >= 1) { sfx.bump(); if (cs === 'in') sfx.honk(); player.knock(fx * cv * .5 + fz * side * 6.5, fz * cv * .5 - fx * side * 6.5); cv *= .35; }
            else if (!moving) { const out = hw - Math.abs(lx) + .02; player.push(fz * side * out, -fx * side * out); player.path = null; }
          }
        }
        if (gone && cs === 'off') { fs = 'gone'; ft = 0; }
      } else if (fs === 'gone') {
        // depois do abraço: a mãe fica em casa (sai se clicar na casa), o pai fica na frente da madeireira
        // e a Maira só aparece de vez em quando, de SUV branco
        pull.visible = false; mom.n.x = DOOR.x; mom.n.z = DOOR.z; mom.n.scale = 0;
        dad.n.x = DAD.x; dad.n.z = DAD.z; dad.n.heading = 0; dad.n.scale = 0; ms2 = 'pop';
        sis.n.scale = 0; away = false; fs = 'after';
      } else if (fs === 'after') {
        // mãe: sai na porta, acena e volta
        if (mstate === 'out') { mom.n.scale = Math.min(1, mom.n.scale + dt * 5); if (mom.n.moveTo(MOMSPOT.x, MOMSPOT.z, 1.6, dt)) { mstate = 'wave'; mtt = 0; mom.n.person.pose = 'wave'; ui.bubble('Hi, honey!', () => mom.n.headPos, { hold: 1.6, speed: 0 }); } }
        else if (mstate === 'wave') { mtt += dt; mom.n.faceTo(player, dt); if (mtt > 2.4) { mstate = 'in'; mom.n.person.pose = 'none'; } }
        else if (mstate === 'in') { if (mom.n.moveTo(DOOR.x, DOOR.z, 1.6, dt)) { mom.n.scale = Math.max(0, mom.n.scale - dt * 5); if (mom.n.scale === 0) mstate = 'home'; } }
        // pai: fica na frente da madeireira; clicando nele, acena
        if (ms2 === 'pop') { dad.n.scale = Math.min(1, dad.n.scale + dt * 4); if (dad.n.scale === 1) ms2 = 'stand'; }
        else if (ms2 === 'stand') { if (dist(player, DAD) < 6) dad.n.faceTo(player, dt); else dad.n.face(0, dt, 4); }
        else if (ms2 === 'wave') { dtt += dt; dad.n.faceTo(player, dt); if (dtt > 2.2) { ms2 = 'stand'; dad.n.person.pose = 'none'; } }
        // à noite o pai entra na madeireira (não fica na rua); quando amanhece, sai de novo
        if ((ms2 === 'stand' || ms2 === 'wave') && (family.night || 0) > .5) { ms2 = 'toMill'; dad.n.person.pose = 'none'; }
        else if (ms2 === 'toMill') { if (!dad.n.leg) { if (dad.n.moveTo(54, 70.9, 1.4, dt)) dad.n.leg = 1; } else if (dad.n.moveTo(54, 69.1, 1.4, dt)) { dad.n.scale = Math.max(0, dad.n.scale - dt * 5); if (dad.n.scale === 0) { ms2 = 'inMill'; dad.n.leg = 0; } } }
        else if (ms2 === 'inMill' && (family.night || 0) < .3) { ms2 = 'fromMill'; dad.n.x = 54; dad.n.z = 69.1; }
        else if (ms2 === 'fromMill') { dad.n.scale = Math.min(1, dad.n.scale + dt * 5); if (!dad.n.leg) { if (dad.n.moveTo(54, 70.9, 1.4, dt)) dad.n.leg = 1; } else if (dad.n.moveTo(DAD.x, DAD.z, 1.4, dt)) { ms2 = 'stand'; dad.n.leg = 0; } }
        // Maira: quando o bonequinho volta para Barueri, às vezes ela chega de SUV
        const dHome = dist(player, famCenter);
        if (dHome > 18) away = true;
        else if (away && dHome < 12) { away = false; if (Math.random() < .3) family.visit(); }
        if (vs !== 'off') visitStep(dt, t, cam);
      }
      for (const m of fam) m.n.update(dt);

      // coração grande e coraçõezinhos
      if (heartOn && fs === 'hug') {
        const k = ft - hs, pop = Math.min(1, k * 4), s = (.38 + Math.sin(k * 9) * .03) * (pop + Math.sin(pop * Math.PI) * .35);
        heart.visible = true; heart.scale.setScalar(s); heart.position.set(hugAt.x, 1.75 + k * .22, hugAt.z); heart.quaternion.copy(cam.quaternion);
      } else if (heart.visible) { heart.scale.multiplyScalar(Math.max(0, 1 - dt * 7)); heart.position.y += dt * 1.2; if (heart.scale.x < .02) heart.visible = false; }
      for (const h of minis) if (h.m.visible) {
        h.vy -= dt * 2.2; h.m.position.x += h.vx * dt; h.m.position.y += h.vy * dt; h.m.position.z += h.vz * dt;
        h.m.quaternion.copy(cam.quaternion); h.m.scale.setScalar(Math.max(0, .12 * Math.min(1, h.m.position.y)));
        if (h.m.position.y < .1) h.m.visible = false;
      }
    },
  };

  /* ================= Madeireira: serra + cavalinho de madeira andando duro ================= */
  const horse = buildHorse(); horse.visible = false; scene.add(horse);
  const route = [[54, 69.0], [54, 71.2], [57.6, 71.2], [57.6, 72.4], [51.4, 72.4], [51.4, 71.2], [54, 71.2], [54, 69.0]];
  const dust = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .05), mat('#e8c58f')); m.visible = false; scene.add(m); return { m, v: new THREE.Vector3(), life: 0 }; });
  let ms = 'idle', mt = 0, hop = 0, leg = 1, hx = 54, hz = 69, hh = 0, spin = 2, dustT = 0;
  const millFront = { x: 54, z: 70.7 };
  const lumber = {
    get state() { return ms; },
    trigger() { if (ms !== 'idle') return; ms = 'saw'; mt = 0; sfx.saw(2.4); },
    update(dt) {
      mt += dt;
      spin += ((ms === 'saw' ? 38 : 2) - spin) * Math.min(1, dt * 3); mill.blade.rotation.x += spin * dt;
      if (ms === 'saw') {
        dustT -= dt;
        if (dustT < 0 && mt > .5 && mt < 2.1) {
          dustT = .05; const d = dust.find(d => !d.m.visible);
          if (d) { d.m.visible = true; d.life = .7; d.m.position.set(54 + (Math.random() - .5) * .5, .55, 68.7); d.v.set((Math.random() - .5) * 1.5, 1.5 + Math.random() * 1.5, 1 + Math.random() * 2); }
        }
        if (mt > 2.3) { ms = 'horse'; leg = 1; hop = 0; hx = route[0][0]; hz = route[0][1]; hh = 0; horse.visible = true; }
      } else if (ms === 'horse') {
        // anda em pulinhos duros, como criança brincando com o brinquedo
        const [tx, tz] = route[leg], dx = tx - hx, dz = tz - hz, d = Math.hypot(dx, dz), want = Math.atan2(dx, dz);
        const turning = Math.abs(angDiff(want, hh)) > .05;
        hop += dt / .27;
        if (hop >= 1) { hop = 0; sfx.clop(); if (turning) { hh = angleLerp(hh, want, .5); if (Math.abs(angDiff(want, hh)) < .1) hh = want; } }
        const k = Math.min(hop / .6, 1), air = k < 1;
        if (!turning && air && d > 0) { const s = Math.min(d, 1.9 * dt); hx += dx / d * s; hz += dz / d * s; }
        if (d < .05 && !turning) { leg++; if (leg >= route.length) { ms = 'cool'; mt = 0; horse.visible = false; sfx.pop(); } }
        horse.position.set(hx, groundY(hx, hz) + (air ? Math.sin(k * Math.PI) * .16 : 0), hz);
        horse.rotation.set(air ? Math.sin(k * Math.PI * 2) * -.22 : 0, hh, 0, 'YXZ');
      } else if (ms === 'cool' && mt > 1.5) ms = 'idle';
      for (const d of dust) if (d.m.visible) { d.life -= dt; d.v.y -= dt * 6; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += dt * 9; if (d.life < 0 || d.m.position.y < .05) d.m.visible = false; }
    },
  };

  /* ================= Escola de inglês: aluninho "The book is on the table" ================= */
  const kid = npc(scene, LOOKS.student, 36.5, 73.5); kid.scale = 0; kid.heading = Math.PI / 2;
  const book = new THREE.Mesh(new THREE.BoxGeometry(.16, .2, .05), mat('#3b82c4')); book.position.set(0, -.3, .06); kid.person.arms[1].add(book);
  let ss = 'idle', st = 0, bubble = null;
  const schoolFront = { x: 38.4, z: 73.5 }, kidSpot = { x: 37.7, z: 73.9 };   // Oxford no fim da rua (portão para o leste)
  const english = {
    get state() { return ss; },
    trigger() { if (ss !== 'idle') return; ss = 'out'; st = 0; kid.x = 36.6; kid.z = 73.5; kid.scale = .05; sfx.pop(); },
    update(dt) {
      st += dt;
      if (ss === 'idle' && player.enabled && dist(player, schoolFront) < 1.7) english.trigger();
      if (ss === 'out') {
        kid.scale = Math.min(1, kid.scale + dt * 5);
        // para ao lado do bonequinho, sem ficar em cima dele
        const close = Math.abs(player.x - kidSpot.x) < .6 && Math.abs(player.z - kidSpot.z) < .7;
        const tx = close ? kidSpot.x + (player.x >= kidSpot.x ? -.75 : .75) : kidSpot.x;
        if (kid.moveTo(tx, kidSpot.z, 2.6, dt)) {
          ss = 'talk'; st = 0; kid.person.pose = 'talk';
          bubble = ui.bubble('The book is on the table', () => kid.headPos, { hold: 2.6, speed: 17, onChar: () => sfx.blip(1050) });
        }
      } else if (ss === 'talk') {
        kid.face(dist(player, kid) < 4 ? Math.atan2(player.x - kid.x, player.z - kid.z) : 0, dt, 8);
        if (!ui.items.includes(bubble)) { ss = 'back'; st = 0; kid.person.pose = 'none'; }
      } else if (ss === 'back') {
        if (kid.moveTo(36.6, 73.5, 2.6, dt)) { kid.scale = Math.max(0, kid.scale - dt * 5); if (kid.scale === 0) { ss = 'cool'; st = 0; } }
      } else if (ss === 'cool' && st > 4 && dist(player, schoolFront) > 3) ss = 'idle';
      kid.update(dt);
    },
  };

  /* ================= Ponto de ônibus (o Rio ainda vem) ================= */
  let busSaid = false;
  const bus = { update() {
    const d = dist(player, props.busPos);
    // o ônibus de verdade fica em src/rio/index.js
    if (d > 4) busSaid = false;
  } };

  // onde o bonequinho vai parar quando clicam num lugar
  const targets = [
    ...fam.map((m, i) => ({ group: m.n.person.root, get to() { return family.state !== 'after' ? famCenter : i === 1 ? { x: DAD.x, z: DAD.z + 1 } : null; }, onClick: () => { if (i === 1) family.dadWave(); } })),
    { group: home.group, to: { x: 45.6, z: 70.6 }, onClick: () => family.momOut() },
    { group: mill.group, to: { x: 52.6, z: 71.6 }, onClick: () => lumber.trigger() },   // o cavalinho só sai se clicar na madeireira
    { group: school.group, to: { x: 38.6, z: 73.5 } },
  ];

  return {
    targets, focus: { x: 49.5, z: 71.5 }, family, lumber, english,
    update(dt, t, cam) { home.update(dt); family.update(dt, t, cam); lumber.update(dt); english.update(dt); bus.update(); school.update(dt, t, player); },
  };
}
