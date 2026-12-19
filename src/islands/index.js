// Ilhas (só de aviãozinho): Europa (frio, pontos turísticos, foto com flash) e Nordeste (praias, espreguiçadeiras).
// Ver roteiro-animacoes.md.
import * as THREE from 'three';
import { box, at, mat, sign, clamp } from '../util.js';
import { blockTile } from '../world/map.js';
import { palm, umbrella } from '../rio/index.js';
import { sfx } from '../audio/audio.js';

const cyl = (rt, rb, h, color, seg = 16, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color, o)); m.castShadow = true; return m; };
const beam = (g, a, b, th, color) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), m = box(th, va.distanceTo(vb), th, color, .03);
  m.position.copy(va).add(vb).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); g.add(m); return m;
};

function miniAirport(scene, x0, z0, w, h, label) {
  const g = new THREE.Group(); scene.add(g);
  const cx = x0 + w / 2, cz = z0 + h / 2, H = 1.4;
  at(box(w - .6, H, h - .6, '#e9eef2', .16), cx, H / 2, cz, g);
  at(box(w - .4, .18, h - .4, '#3b82c4', .08), cx, H + .08, cz, g);
  at(box(w - 1.6, .6, .08, '#9fd3ee', .03, { roughness: .25 }), cx, .85, z0 + h - .28, g);
  at(box(.9, 1.0, .1, '#2f5fa8', .04), cx, .5, z0 + h - .26, g);
  const sg = sign(label, { w: 2.6, h: .5, bg: '#2f5fa8', fg: '#ffffff', border: '#ffffff', font: 'bold 54px Arial, sans-serif' });
  at(sg, cx, H + .6, cz + .42, g); at(box(2.7, .6, .08, '#1f3f73', .03), cx, H + .6, cz + .37, g);
  at(cyl(.03, .03, 1.5, '#dcdcdc', 6), x0 + w - .4, H + .75, z0 + .6, g);
  const sock = at(new THREE.Mesh(new THREE.ConeGeometry(.14, .6, 10, 1, true), mat('#ff7a3d', { side: THREE.DoubleSide })), x0 + w - .1, H + 1.4, z0 + .6, g); sock.rotation.z = Math.PI / 2;
  return g;
}

/* ---------------- Europa: quatro pontos turísticos, lado a lado (desenhos próprios, bem simples) ---------------- */
function colosseum(scene) {
  const g = new THREE.Group(), stone = '#e3d3b4';
  const ring = (rx, rz, ix, iz, a0, a1, y, h) => {
    const s = new THREE.Shape(), n = 40;
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rx, Math.sin(a) * rz); }
    for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; s.lineTo(Math.cos(a) * ix, Math.sin(a) * iz); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat(stone)); m.castShadow = m.receiveShadow = true; m.position.y = y; g.add(m);
  };
  ring(3.5, 2.15, 2.5, 1.3, 0, Math.PI * 2, 0, 1.5);
  ring(3.5, 2.15, 2.9, 1.65, Math.PI * .15, Math.PI * 1.25, 1.5, 1.0);     // o lado mais alto, que sobrou
  const floor = at(cyl(1, 1, .06, '#d9c08a', 32), 0, .05, 0, g); floor.scale.set(2.5, 1, 1.3);
  for (let i = 0; i < 26; i++) for (const y of [.42, 1.08, 1.95]) {
    const a = i / 26 * Math.PI * 2; if (y > 1.5 && (a < Math.PI * .2 || a > Math.PI * 1.2)) continue;
    const d = at(box(.3, .44, .12, '#6b5a44', .1), Math.cos(a) * 3.47, y, -Math.sin(a) * 2.13, g); d.rotation.y = a + Math.PI / 2; d.castShadow = false;
  }
  g.position.set(30, 0, 7.5); scene.add(g); return g;
}
function eiffel(scene) {
  const g = new THREE.Group(), iron = '#7d6b57';
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    beam(g, [sx * 1.55, 0, sz * 1.55], [sx * .85, 1.5, sz * .85], .34, iron);
    beam(g, [sx * .8, 1.6, sz * .8], [sx * .42, 3.3, sz * .42], .26, iron);
    beam(g, [sx * .4, 3.4, sz * .4], [sx * .1, 5.6, sz * .1], .2, iron);
  }
  at(box(2.1, .18, 2.1, iron, .05), 0, 1.55, 0, g); at(box(1.15, .16, 1.15, iron, .05), 0, 3.35, 0, g); at(box(.5, .3, .5, iron, .05), 0, 5.7, 0, g);
  for (const [x, z, r] of [[0, 1.2, 0], [0, -1.2, 0], [1.2, 0, Math.PI / 2], [-1.2, 0, Math.PI / 2]]) { const arch = new THREE.Mesh(new THREE.TorusGeometry(.8, .07, 6, 14, Math.PI), mat(iron)); arch.rotation.y = r; arch.position.set(x, .6, z); g.add(arch); }
  const spire = at(cyl(.02, .12, 1.9, iron, 4), 0, 6.75, 0, g);
  at(ball(.07, '#ffd95a', { emissive: '#ffd95a', emissiveIntensity: .8 }), 0, 7.75, 0, g);
  g.position.set(41, 0, 6.8); scene.add(g); return g;
}
function guell(scene) {
  const g = new THREE.Group(), tiles = ['#e45d8f', '#4b9fd5', '#ffd95a', '#5cba6a', '#ff7a59', '#ffffff', '#8e6bd8'];
  // casinha de conto de fadas: telhado branco ondulado e torre azul e branca
  at(box(1.8, 1.3, 1.6, '#d9b98a', .2), -2.3, .65, -1, g);
  const roof = at(ball(1.15, '#f6f1e4'), -2.3, 1.35, -1, g); roof.scale.set(1, .5, .9);
  for (let i = 0; i < 7; i++) at(ball(.12, tiles[i]), -2.3 + Math.cos(i * .9) * .85, 1.5 + Math.sin(i * 1.7) * .08, -1 + Math.sin(i * .9) * .75, g);
  for (let i = 0; i < 6; i++) at(cyl(.2 - i * .022, .22 - i * .022, .36, i % 2 ? '#ffffff' : '#4b9fd5', 12), -1.6, 1.6 + i * .36, -1.2, g);
  at(ball(.16, '#ffffff'), -1.6, 3.75, -1.2, g);
  at(box(.5, .7, .1, '#7a4b2a', .2), -2.3, .35, -.18, g);
  // banco ondulado de mosaico
  for (let i = 0; i < 26; i++) { const x = -3.4 + i * .27, z = 1.5 + Math.sin(i * .62) * .38; at(box(.28, .34, .3, tiles[i % 7], .07), x, .17, z, g); at(box(.28, .3, .1, tiles[(i + 3) % 7], .04), x, .47, z - .14, g); }
  // escadaria com a salamandra colorida
  for (let i = 0; i < 4; i++) at(box(2.2, .16, .36, '#efe6d2', .04), 1.6, .08 + i * .16, .9 - i * .36, g);
  for (let i = 0; i < 7; i++) at(ball(.17 - Math.abs(i - 2) * .018, tiles[i]), 1.6 + Math.sin(i * .9) * .12, .5 + (6 - i) * .1, 1.1 - i * .24, g);
  for (const [dx, dz] of [[-.28, .7], [.28, .7], [-.28, .2], [.28, .2]]) at(ball(.07, '#ffd95a'), 1.6 + dx, .5, dz, g);
  // colunas e terraço
  for (let i = 0; i < 5; i++) at(cyl(.14, .16, 1.3, '#efe6d2', 10), .4 + i * .6, .65, -1.5, g);
  at(box(3.3, .22, 1.3, '#efe6d2', .08), 1.6, 1.4, -1.5, g);
  for (let i = 0; i < 12; i++) at(ball(.11, tiles[i % 7]), .15 + i * .265, 1.56, -.92, g);
  g.position.set(52, 0, 7.4); scene.add(g); return g;
}
function palace(scene) {
  const g = new THREE.Group(), stone = '#e9e1cf';
  at(box(10.6, 2.0, 2.6, stone, .1), 0, 1.0, -.6, g);
  at(box(3.2, 2.4, 3.0, stone, .1), 0, 1.2, -.5, g);
  for (const sx of [-1, 1]) at(box(1.9, 2.2, 2.9, stone, .1), sx * 4.45, 1.1, -.55, g);
  at(box(10.8, .16, 2.8, '#d3c9b2', .05), 0, 2.05, -.6, g);
  const tri = new THREE.Shape(); tri.moveTo(-1.6, 0); tri.lineTo(1.6, 0); tri.lineTo(0, .7); tri.closePath();
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: .3, bevelEnabled: false }), mat(stone)); ped.position.set(0, 2.4, .75); ped.castShadow = true; g.add(ped);
  for (let i = 0; i < 6; i++) at(cyl(.1, .1, 1.5, '#f6f1e4', 10), -1.25 + i * .5, 1.55, 1.04, g);
  at(box(3.2, .12, .5, '#d3c9b2', .04), 0, .78, 1.1, g);
  for (const y of [.55, 1.4]) for (let i = 0; i < 17; i++) { const x = -4.9 + i * .6125; if (Math.abs(x) < 1.6 && y > .9) continue; at(box(.26, .46, .06, '#5a6a80', .04), x, y, Math.abs(x) < 1.6 ? 1.02 : Math.abs(x) > 3.5 ? .92 : .72, g).castShadow = false; }
  at(cyl(.03, .03, 1.5, '#dcdcdc', 6), 0, 3.75, .3, g);
  const flag = at(box(.7, .42, .03, '#c9483a'), .38, 4.25, .3, g); at(box(.7, .1, .035, '#f2b134'), .38, 4.25, .3, g);
  // grade e portão
  for (let i = 0; i < 44; i++) { const x = -5.3 + i * .247; if (Math.abs(x) < .7) continue; at(box(.04, .7, .04, '#1d2433'), x, .35, 2.45, g).castShadow = false; }
  for (const sx of [-1, 1]) { at(box(4.5, .05, .05, '#1d2433'), sx * 3.0, .62, 2.45, g); at(box(.3, 1.0, .3, stone, .05), sx * .75, .5, 2.45, g); at(ball(.12, '#f2b134'), sx * .75, 1.1, 2.45, g); }
  // guardinhas de casaco vermelho e chapéu alto
  for (const sx of [-1, 1]) {
    const gd = new THREE.Group();
    at(cyl(.11, .13, .4, '#22252c', 10), 0, .2, 0, gd); const body = at(ball(.17, '#c9302c'), 0, .55, 0, gd); body.scale.set(1, 1.25, .85);
    at(ball(.12, '#e3b590'), 0, .86, 0, gd); const hat = at(ball(.14, '#15171c'), 0, 1.04, 0, gd); hat.scale.set(1, 1.6, 1);
    at(gd, sx * 1.35, 0, 2.75, g);
  }
  g.userData.flag = flag;
  g.position.set(67, 0, 7.1); scene.add(g); return g;
}

const SKIP = ['EU Airport', 'NE Airport', 'Colosseum', 'Eiffel Tower', 'Park Güell', 'Buckingham Palace'];
export const ISLAND_PLACES = SKIP;

export function setupIslands({ scene, ui, player, plane, tata }) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  miniAirport(scene, 14, 3, 6, 5, 'AIRPORT'); miniAirport(scene, 20, 24, 6, 4, 'AIRPORT');

  /* ================= Europa ================= */
  const marks = [
    { g: colosseum(scene), name: 'Colosseum · Rome', at: [30, 4.2, 7.5] },
    { g: eiffel(scene), name: 'Eiffel Tower · Paris', at: [41, 8.6, 6.8] },
    { g: guell(scene), name: 'Park Güell · Barcelona', at: [52, 4.6, 7.4] },
    { g: palace(scene), name: 'Buckingham Palace · London', at: [67, 5.2, 7.1] },
  ];
  for (const m of marks) ui.label(m.name, new THREE.Vector3(...m.at), { range: 13 });
  // caixa invisível em volta de cada um, para o clique pegar fácil (a torre é cheia de vãos)
  for (const m of marks) {
    const bb = new THREE.Box3().setFromObject(m.g), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    m.hit = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), new THREE.MeshBasicMaterial({ visible: false })); m.hit.position.copy(c); scene.add(m.hit);
  }
  const flashEl = document.getElementById('flash');
  let cool = 0;
  const europe = {
    marks,
    in: () => player.z < 19,
    // clicou num ponto turístico: flash e barulho de foto
    click(ray) {
      if (!europe.in() || cool > 0 || player.riding) return false;
      if (!marks.some(m => ray.intersectObject(m.hit).length)) return false;
      cool = .9; sfx.shutter(); player.person.pose = 'talk';
      flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on');
      return true;
    },
    update(dt, t) {
      if (cool > 0) { cool -= dt; if (cool <= 0 && player.person.pose === 'talk') player.person.pose = 'none'; }
      marks[3].g.userData.flag.rotation.y = Math.sin(t * 3) * .25;
    },
  };

  /* ================= Nordeste ================= */
  const ne = new THREE.Group(); scene.add(ne);
  for (const [x, z, s] of [[30, 30.7, 1], [33.2, 31.4, .9], [49.5, 31.2, 1.05], [52.5, 30.8, .95], [57, 31.3, 1], [64.5, 31.5, 1.1], [69.5, 30.9, .9], [74, 31.4, 1], [77.2, 31, .95]]) palm(ne, x, z, s);
  for (const [x, z, c] of [[43, 31.8, '#4b9fd5'], [56, 33.2, '#e45d8f'], [66.5, 33, '#ffd95a'], [72, 32.4, '#ff7a59']]) ne.add(umbrella(x, z, c));
  // espreguiçadeiras de Maragogi (com um guarda-sol no meio)
  const L = { x: 35.4, z: 32.4 };
  for (const dx of [0, 1.15]) {
    const ch = new THREE.Group();
    at(box(.56, .08, 1.25, '#f6f1e4', .04), 0, .3, .12, ch); const back = at(box(.56, .08, .7, '#f6f1e4', .04), 0, .46, -.72, ch); back.rotation.x = .5;
    for (const [x, z] of [[-.22, .6], [.22, .6], [-.22, -.4], [.22, -.4]]) at(box(.05, .3, .05, '#8a5a36'), x, .15, z, ch);
    at(box(.5, .02, 1.2, '#4bb3a8', .01), 0, .345, .12, ch);
    at(ch, L.x + dx, 0, L.z, ne);
  }
  const shade = umbrella(L.x + .58, L.z - .95, '#ffffff'); shade.scale.setScalar(1.25); ne.add(shade);
  // capelinha branca da Praia dos Carneiros
  const chapel = new THREE.Group();
  at(box(1.5, 1.3, 1.7, '#fbfaf5', .08), 0, .65, 0, chapel);
  const tri = new THREE.Shape(); tri.moveTo(-.8, 0); tri.lineTo(.8, 0); tri.lineTo(0, .7); tri.closePath();
  const gab = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.74, bevelEnabled: false }), mat('#fbfaf5')); gab.position.set(0, 1.3, -.87); gab.castShadow = true; chapel.add(gab);
  for (const s of [1, -1]) { const r = at(box(1.0, .07, 1.9, '#c9715a', .02), s * .42, 1.68, 0, chapel); r.rotation.z = -s * .72; }
  at(box(.4, .75, .08, '#3b82c4', .15), 0, .38, .86, chapel); at(box(.5, 1.0, .5, '#fbfaf5', .06), 0, 2.2, .5, chapel); at(box(.2, .26, .52, '#3b82c4', .08), 0, 2.3, .5, chapel);
  at(chapel, 61, 0, 32); ne.add(chapel); for (const tx of [60, 61]) for (const ty of [31, 32]) blockTile(tx, ty);
  // jangada passeando no mar
  const boat = new THREE.Group(); at(box(.6, .16, 1.6, '#c99a62', .07), 0, .05, 0, boat); at(cyl(.03, .03, 1.5, '#7a5233', 6), 0, .8, .1, boat);
  const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 1.3); sail.lineTo(.95, 0); sail.closePath();
  const sm = new THREE.Mesh(new THREE.ShapeGeometry(sail), mat('#ffffff', { side: THREE.DoubleSide })); sm.position.set(.03, .22, .1); sm.rotation.y = -Math.PI / 2; boat.add(sm); scene.add(boat);
  ui.label('Maragogi', new THREE.Vector3(41, 2, 32.5), { range: 10 });
  ui.label('Praia dos Carneiros', new THREE.Vector3(61, 3.4, 32), { range: 10 });

  let burn = 0, lieT = 0, leftLounger = true;
  const beach = {
    in: () => player.z > 21 && player.z < 37,
    update(dt, t) {
      boat.position.set(52 + Math.sin(t * .12) * 14, -.32 + Math.sin(t * 1.5) * .04, 36.6 + Math.cos(t * .2) * .5); boat.rotation.z = Math.sin(t * 1.5) * .05; boat.rotation.y = Math.cos(t * .12) > 0 ? Math.PI / 2 : -Math.PI / 2;
      // parou do lado da espreguiçadeira: deita (a Tata deita na outra)
      const d = Math.hypot(player.x - L.x, player.z - (L.z + .9));
      if (d > 1.8) leftLounger = true;
      lieT = (!player.lying && leftLounger && d < .8 && !player.moving && player.enabled) ? lieT + dt : 0;
      if (lieT > .5) { player.lying = { x: L.x, z: L.z + .15 }; player.path = null; leftLounger = false; sfx.pop(); }
      // no Nordeste vai ficando vermelhinho de sol: devagar andando, bem mais deitado
      const target = !beach.in() || player.riding ? 0 : player.lying ? .85 : .3;
      burn += (target - burn) * Math.min(1, dt * (target > burn ? .16 : .25));
      player.person.sunburn(burn); tata.person.sunburn(burn);
    },
  };

  /* ================= Voos: escolher o destino no portão ================= */
  const PORTS = {
    sp: { name: 'São Paulo', gate: { x: 17, z: 50.5 }, park: [19.5, 42], rot: -Math.PI / 2 },
    eu: { name: 'Europe', gate: { x: 17, z: 9.5 }, park: [22.6, 5.6], rot: 0 },
    ne: { name: 'Northeast', gate: { x: 23, z: 28.5 }, park: [28.8, 26.1], rot: 0 },
  };
  ui.label('Gate · wait here to fly', new THREE.Vector3(17, 2.2, 9.5), { range: 7 });
  ui.label('Gate · wait here to fly', new THREE.Vector3(23, 2.2, 28.5), { range: 7 });
  const choice = document.getElementById('choice');
  let here = 'sp', fs = 'idle', ft = 0, armed = true, waitT = 0, from = null, to = null, eng = null, spin = 3;
  const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), C0 = new THREE.Vector3(), C1 = new THREE.Vector3(), pos = new THREE.Vector3(), nxt = new THREE.Vector3();
  const bez = (out, k) => { const u = 1 - k; return out.set(0, 0, 0).addScaledVector(P0, u * u * u).addScaledVector(C0, 3 * u * u * k).addScaledVector(C1, 3 * u * k * k).addScaledVector(P1, k * k * k); };
  const alt = k => Math.sin(Math.PI * k) ** 1.15 * 7.5;
  const flight = {
    get state() { return fs; }, get here() { return here; },
    go(dest) {
      if (fs !== 'menu' || dest === here || !PORTS[dest]) return;
      choice.classList.remove('on'); fs = 'fly'; ft = 0; from = PORTS[here]; to = PORTS[dest]; flight.dest = dest;
      player.riding = true; player.lying = null; sfx.pop(); eng = sfx.engine();
      P0.set(from.park[0], 0, from.park[1]); P1.set(to.park[0], 0, to.park[1]);
      C0.copy(P0).add(new THREE.Vector3(Math.sin(from.rot), 0, Math.cos(from.rot)).multiplyScalar(11));
      C1.copy(P1).sub(new THREE.Vector3(Math.sin(to.rot), 0, Math.cos(to.rot)).multiplyScalar(11));
    },
    update(dt, t) {
      ft += dt;
      const port = PORTS[here], d = dist(player, port.gate);
      if (d > 3 && fs === 'idle') armed = true;
      waitT = (fs === 'idle' && armed && d < 1.2 && !player.moving && player.enabled && !player.riding) ? waitT + dt : 0;
      if (waitT > .5) {
        fs = 'menu'; armed = false; waitT = 0; sfx.blip(880);
        choice.innerHTML = '<h2>Where to?</h2>';
        Object.entries(PORTS).filter(([k]) => k !== here).forEach(([k, p], i) => { const b = document.createElement('button'); b.textContent = `${i + 1} · ${p.name}`; b.dataset.dest = k; b.onclick = () => flight.go(k); choice.append(b); });
        choice.classList.add('on');
      }
      if (fs === 'menu' && d > 1.8) { fs = 'idle'; choice.classList.remove('on'); }
      spin += ((fs === 'fly' ? 45 : fs === 'menu' ? 22 : 3) - spin) * Math.min(1, dt * 2.5); plane.userData.prop.rotation.z += spin * dt;
      if (fs === 'fly') {
        const T = 7.5, k = clamp((ft - .6) / T, 0, 1), e = k * k * (3 - 2 * k);
        bez(pos, e); pos.y = alt(e); bez(nxt, Math.min(1, e + .01)); nxt.y = alt(Math.min(1, e + .01));
        plane.position.copy(pos);
        if (e < .995) { const dx = nxt.x - pos.x, dy = nxt.y - pos.y, dz = nxt.z - pos.z, yaw = Math.atan2(dx, dz); const turn = Math.atan2(Math.sin(yaw - plane.rotation.y), Math.cos(yaw - plane.rotation.y)); plane.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)) * .8, yaw, clamp(-turn * 6, -.5, .5), 'YXZ'); }
        player.x = pos.x; player.z = pos.z;
        if (eng) eng.set(.7, 6 + Math.sin(Math.PI * e) * 8);
        if (k >= 1) {
          here = flight.dest; fs = 'idle'; armed = false; plane.rotation.set(0, to.rot, 0); plane.position.y = 0;
          player.x = to.gate.x; player.z = to.gate.z; player.heading = 0; player.riding = false; player.lock(.4); sfx.pop(); if (eng) { eng.stop(); eng = null; }
        }
      } else plane.position.y = Math.sin(t * 2.2) * .012;
    },
  };
  addEventListener('keydown', e => { if (fs !== 'menu') return; const b = choice.querySelectorAll('button')[e.code === 'Digit1' || e.code === 'Numpad1' ? 0 : e.code === 'Digit2' || e.code === 'Numpad2' ? 1 : -1]; if (b) flight.go(b.dataset.dest); });

  return {
    europe, beach, flight,
    update(dt, t) {
      flight.update(dt, t); europe.update(dt, t); beach.update(dt, t);
      // frio da Europa: sobretudo, cachecol e óculos escuros
      const look = europe.in() && !player.riding ? 'europe' : 'default';
      if (look !== this.look) { this.look = look; player.person.outfit(look); tata.person.outfit(look); if (look === 'europe') sfx.pop(); }
    },
  };
}
