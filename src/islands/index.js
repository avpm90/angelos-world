// Ilhas (só de aviãozinho): Europa (frio, pontos turísticos, foto com flash) e Nordeste (praias, espreguiçadeiras).
// Ver roteiro-animacoes.md.
import * as THREE from 'three';
import { box, at, mat, sign, clamp } from '../util.js';
import { blockTile, addObstacle, tile } from '../world/map.js';
import { palm, umbrella } from '../rio/index.js';
import { sfx, clip } from '../audio/audio.js';
import { loadModel } from '../world/models.js';
import { duomo, rijks, grandPlace, bigben, setupEurope2 } from './europe2.js';
import { batlloOutside as batllo, setupBatlloInside } from './batllo.js';
import { setupNE2 } from './ne2.js';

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
  // Coliseu do estilo novo (modelo do Blender, public/models/coliseu.glb), no mesmo lugar e tamanho do antigo
  const g = new THREE.Group();
  loadModel('./models/coliseu.glb').then(m => {
    m.traverse(o => { if (o.isMesh && /^praca/.test(o.name)) o.visible = false; });
    const bb = new THREE.Box3(); m.traverse(o => { if (o.isMesh && o.visible) bb.expandByObject(o); });
    const sz = bb.getSize(new THREE.Vector3()); m.scale.setScalar(7.2 / Math.max(sz.x, sz.z));
    const bb2 = new THREE.Box3(); m.updateMatrixWorld(true); m.traverse(o => { if (o.isMesh && o.visible) bb2.expandByObject(o); });
    const c = bb2.getCenter(new THREE.Vector3()); m.position.set(-c.x, -bb2.min.y, -c.z); g.add(m);
  });
  g.position.set(132.5, 0, 7.5); scene.add(g); return g;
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
  g.scale.setScalar(.75); g.position.set(117, 0, 17.6); scene.add(g); return g;   // Paris: menor, na frente do aeroporto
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
  g.scale.z = -1; g.position.set(171, 0, 17.4); scene.add(g); return g;   // Barcelona, lado de baixo da rua: o mesmo parque, espelhado de frente para a rua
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
    const sw = new THREE.Group(); at(box(.05, 1.5, .03, '#dfe5ea', .01, { metalness: .6, roughness: .3 }), 0, .85, 0, sw); at(box(.22, .05, .06, '#f2b134', .02), 0, .12, 0, sw); at(box(.05, .16, .05, '#3a2a20', .02), 0, .02, 0, sw);
    at(sw, -sx * .2, .5, .12, gd); (g.userData.swords ||= []).push({ sw, sx });
    at(gd, sx * 1.35, 0, 2.75, g);
  }
  g.userData.flag = flag;
  g.position.set(185, 0, 7.1); scene.add(g); return g;   // Inglaterra: no fim da ilha
}

const SKIP = ['EU Airport', 'NE Airport', 'Colosseum', 'Eiffel Tower', 'Park Güell', 'Buckingham Palace', 'Duomo di Milano', 'Rijksmuseum', 'Canal Houses', 'Venice Houses', 'Waffle Stand', 'Grand-Place', 'Casa Batlló', 'Big Ben'];
export const ISLAND_PLACES = SKIP;

export function setupIslands({ scene, ui, player, plane, tata, girl }) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const euAir = miniAirport(scene, 114, 3, 6, 5, 'AIRPORT'), neAir = miniAirport(scene, 7, 14, 6, 4, 'AIRPORT');
  // portas dos fundos/lado e caminho calçado até o avião (ninguém anda na grama)
  const extra = new THREE.Group(); scene.add(extra);

  // fala com sotaque, usando as vozes do próprio navegador (se não tiver a voz, fica só o balão)
  const say = (text, lang, o = {}) => { try {
    if (!window.speechSynthesis || document.getElementById('mute').textContent.includes('OFF')) return;
    const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = o.rate || .9; u.pitch = o.pitch || 1.1;
    const all = speechSynthesis.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === lang.slice(0, 2).toLowerCase());
    const v = (o.male && all.find(v => /henri|paul|claude|r[eé]my|alain|j[eé]r[oô]me|thomas|antoine|male|homme/i.test(v.name))) || all.find(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) || all[0];
    if (v) u.voice = v; speechSynthesis.speak(u);
  } catch { /* sem voz */ } };

  // "croissant" gravado pelo Angelo: se existir public/sounds/croissant.(mp3|m4a|ogg|wav|webm), toca ele em vez da voz do navegador
  let croissant = null;
  (async () => { for (const ext of ['mp3', 'mp4', 'm4a', 'ogg', 'wav', 'webm']) { try { const r = await fetch(`./sounds/croissant.${ext}`, { method: 'HEAD' }); if (r.ok && !(r.headers.get('content-type') || '').includes('html')) { croissant = clip(`./sounds/croissant.${ext}`, .35).el; break; } } catch { /* sem arquivo */ } } })();

  /* ================= Europa ================= */
  const marks = [
    { key: 'colosseum', g: colosseum(scene), name: 'Colosseum · Rome', at: [132.5, 4.2, 7.5] },
    { key: 'eiffel', g: eiffel(scene), name: 'Eiffel Tower · Paris', at: [117, 6.7, 17.6] },
    { key: 'guell', g: guell(scene), name: 'Park Güell · Barcelona', at: [171, 4.6, 17.4] },
    { key: 'palace', g: palace(scene), name: 'Buckingham Palace · London', at: [185, 5.2, 7.1] },
    { key: 'duomo', g: duomo(scene), name: 'Duomo · Milan', at: [143, 5.6, 6.6] },
    { key: 'rijks', g: rijks(scene), name: 'Rijksmuseum · Amsterdam', at: [155.6, 6.2, 6.0] },
    { key: 'grand', g: grandPlace(scene), name: 'Grand-Place · Brussels', at: [155.6, 8.3, 19.5] },
    { key: 'bigben', g: bigben(scene), name: 'Big Ben · London', at: [181, 7.4, 18.7] },
  ];
  const e2 = setupEurope2({ scene, ui, player, girl });
  // Casa Batlló: clicar no prédio leva até a porta e entra (o interior fica em batllo.js)
  const batG = batllo(scene); ui.label('Casa Batlló · Barcelona', new THREE.Vector3(171, 7.4, 6.4), { range: 13 });
  const bat = setupBatlloInside({ scene, ui, player, girl, building: batG });
  for (const m of marks) {
    ui.label(m.name, new THREE.Vector3(...m.at), { range: 13 });
    // caixa invisível em volta de cada um, para o clique pegar fácil (a torre é cheia de vãos)
    let bb = new THREE.Box3().setFromObject(m.g);
    // o Coliseu novo carrega depois (modelo do Blender): usa o tamanho dele direto, para o clique funcionar
    if (m.key === 'colosseum') bb = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(132.5, 1.6, 7.5), new THREE.Vector3(7.4, 3.2, 6.2));
    const size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    m.hit = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), new THREE.MeshBasicMaterial({ visible: false })); m.hit.position.copy(c); scene.add(m.hit);
    m.pos = new THREE.Vector3(m.at[0], 2.4, m.at[2]);
  }
  const flashEl = document.getElementById('flash');
  const burst = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false })); burst.visible = false; burst.renderOrder = 9; scene.add(burst);
  const camPos = new THREE.Vector3(), headPos = new THREE.Vector3();
  // salamandra de azulejo que sai passeando
  const liz = new THREE.Group(), tiles = ['#e45d8f', '#4b9fd5', '#ffd95a', '#5cba6a', '#ff7a59', '#ffffff', '#8e6bd8'], segs = [];
  for (let i = 0; i < 9; i++) { const s = at(ball(i === 0 ? .15 : .14 - Math.abs(i - 3) * .012, tiles[i % 7]), 0, .13, -i * .17, liz); segs.push(s); }
  for (const sx of [-1, 1]) { at(ball(.04, '#1d2433'), sx * .08, .22, .08, liz); for (const z of [-.25, -.85]) at(ball(.06, '#ffd95a'), sx * .19, .06, z, liz); }
  liz.scale.setScalar(1.5); liz.visible = false; scene.add(liz);
  const lizRoute = [[172.6, 15.4], [172.6, 13.6], [166.5, 13.6], [166.5, 12.6], [175.5, 12.6], [175.5, 13.6], [172.6, 13.6], [172.6, 15.4]];
  let lizLeg = 0, lizT = 0;
  const swords = marks[3].g.userData.swords;
  let photo = null, gate = 0, cool = 0;
  const europe = {
    marks, get photo() { return photo; },
    in: () => player.z < 22 && player.x > 100,
    // clicou num ponto turístico: levanta a câmera, flash e barulho de foto; depois cada lugar faz a sua graça
    click(ray) {
      if (!europe.in() || cool > 0 || player.riding || photo) return false;
      // pega o ponto turístico mais perto; se o clique acertou antes outra coisa (carrinho de waffle, gôndola), deixa para ela
      let m = null, md = Infinity; for (const k of marks) { const h = ray.intersectObject(k.hit); if (h.length && h[0].distance < md) { md = h[0].distance; m = k; } }
      if (!m) return false;
      // compara com o prédio de verdade (a caixa de clique é maior que ele)
      const real = ray.intersectObject(m.g, true), rd = real.length ? real[0].distance : Infinity;
      for (const tg of [...e2.targets, ...bat.targets]) { const h = ray.intersectObject(tg.group, true); if (h.length && h[0].distance < rd) return false; }
      photo = { m, t: 0, shot: false, fx: false }; cool = 2.2; player.lock(1.5);
      return true;
    },
    update(dt, t) {
      if (cool > 0) cool -= dt;
      if (photo) {
        photo.t += dt; player.person.pose = 'photo';
        player.heading = Math.atan2(photo.m.at[0] - player.x, photo.m.at[2] - player.z);
        if (!photo.shot && photo.t > .45) {
          photo.shot = true; sfx.shutter();
          // o "croissant" gravado sai junto com o flash, num volume mais baixo
          if (photo.m.key === 'eiffel' && croissant && !document.getElementById('mute').textContent.includes('OFF')) { croissant.currentTime = 0; croissant.play().catch(() => {}); }
          player.person.camera.getWorldPosition(camPos); burst.position.copy(camPos); burst.visible = true; burst.material.opacity = 1; burst.scale.setScalar(.2);
          flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on');
        }
        if (!photo.fx && photo.t > .95) {
          photo.fx = true; const k = photo.m.key;
          if (k === 'colosseum') sfx.swords();
          if (k === 'duomo') sfx.landmark('milan');
          if (k === 'bigben') sfx.landmark('bigben');
          if (k === 'eiffel' && !croissant) say('Crrroissant !', 'fr-FR', { pitch: .55, rate: .62, male: true });
          if (k === 'guell' && !liz.visible) { liz.visible = true; lizLeg = 1; liz.position.set(lizRoute[0][0], 0, lizRoute[0][1]); liz.rotation.y = 0; sfx.pop(); }
          if (k === 'palace') { gate = 4.2; sfx.swords(true); ui.bubble('No, no!', () => marks[3].pos.set(185, 1.9, 10), { hold: 1.4, speed: 0 }); }
        }
        if (photo.t > 1.5) {
          if (photo.m.key === 'palace') ui.bubble('The book is on the table', () => headPos.set(player.x, player.y + 1.25, player.z), { hold: 2.2, speed: 17, onChar: () => sfx.blip(620) });
          player.person.pose = 'none'; photo = null;
        }
      }
      if (burst.visible) { burst.scale.multiplyScalar(1 + dt * 22); burst.material.opacity -= dt * 5; if (burst.material.opacity <= 0) burst.visible = false; }
      // guardas cruzam as espadas na frente do portão
      if (gate > 0) gate -= dt;
      for (const { sw, sx } of swords) sw.rotation.z += ((gate > 0 ? sx * .92 : 0) - sw.rotation.z) * Math.min(1, dt * 9);
      // salamandra andando
      if (liz.visible) {
        lizT += dt; const [tx, tz] = lizRoute[lizLeg], dx = tx - liz.position.x, dz = tz - liz.position.z, d = Math.hypot(dx, dz), s = Math.min(d, 2.6 * dt);
        // desvia do bonequinho: contorna pelo lado em vez de passar por cima
        const bx = d > 0 ? dx / d : 0, bz = d > 0 ? dz / d : 0, px = liz.position.x - player.x, pz = liz.position.z - player.z, pd = Math.hypot(px, pz);
        let vx = bx, vz = bz;
        if (pd < 1.8 && pd > .01) {
          let tx = bz, tz = -bx; if (tx * px + tz * pz < 0) { tx = -tx; tz = -tz; }       // lado do caminho que afasta do bonequinho
          const w = (1.8 - pd) / 1.8 * 2.4; vx += (px / pd * .9 + tx * 1.5) * w; vz += (pz / pd * .9 + tz * 1.5) * w;
          const n = Math.hypot(vx, vz) || 1; vx /= n; vz /= n;
        }
        if (d > 0) { liz.position.x += vx * s; liz.position.z += vz * s; const want = Math.atan2(vx, vz); liz.rotation.y += Math.atan2(Math.sin(want - liz.rotation.y), Math.cos(want - liz.rotation.y)) * Math.min(1, dt * 8); }
        segs.forEach((sg, i) => { sg.position.x = Math.sin(lizT * 9 - i * .7) * .05 * Math.min(i, 3); });
        if (d < (pd < 1.8 ? .9 : .06) && ++lizLeg >= lizRoute.length) { liz.visible = false; sfx.pop(); }
      }
      marks[3].g.userData.flag.rotation.y = Math.sin(t * 3) * .25;
    },
  };

  /* ================= Nordeste ================= */
  const ne = new THREE.Group(); scene.add(ne);
  // embaixo da rua: Maragogi; em cima: Praia dos Carneiros (Aracaju e Porto de Galinhas ficam em ne2.js)
  for (const [x, z, s] of [[30, 21.7, 1], [33.2, 22.4, .9], [48.5, 22.2, 1.05], [31.6, 17.8, .95], [41.8, 17.6, 1], [33.2, 14.6, .9]]) palm(ne, x, z, s);
  for (const [x, z, c] of [[43, 21.8, '#4b9fd5'], [34.2, 16.4, '#e45d8f']]) ne.add(umbrella(x, z, c));
  // espreguiçadeiras: um par em Maragogi e um par na Praia dos Carneiros
  const loungers = [{ x: 35.4, z: 22.4 }, { x: 38.6, z: 15.6 }].map(L => {
    const pair = new THREE.Group();
    for (const dx of [0, 1.15]) {
      const ch = new THREE.Group();
      at(box(.56, .08, 1.25, '#f6f1e4', .04), 0, .3, .12, ch); const back = at(box(.56, .08, .7, '#f6f1e4', .04), 0, .46, -.72, ch); back.rotation.x = .5;
      for (const [x, z] of [[-.22, .6], [.22, .6], [-.22, -.4], [.22, -.4]]) at(box(.05, .3, .05, '#8a5a36'), x, .15, z, ch);
      at(box(.5, .02, 1.2, '#4bb3a8', .01), 0, .345, .12, ch);
      at(ch, L.x + dx, 0, L.z, pair); addObstacle(L.x + dx, L.z - .1, .36); addObstacle(L.x + dx, L.z + .45, .3);
    }
    const shade = umbrella(L.x + .58, L.z - .95, '#ffffff'); shade.scale.setScalar(1.25); pair.add(shade); ne.add(pair);
    ui.label('Sun loungers · walk here', new THREE.Vector3(L.x + .58, 2.5, L.z - .5), { range: 9 });
    return { ...L, pair, spot: { x: L.x, z: L.z + 1.05 }, armed: true };
  });
  // capelinha branca da Praia dos Carneiros
  const chapel = new THREE.Group();
  at(box(1.5, 1.3, 1.7, '#fbfaf5', .08), 0, .65, 0, chapel);
  const tri = new THREE.Shape(); tri.moveTo(-.8, 0); tri.lineTo(.8, 0); tri.lineTo(0, .7); tri.closePath();
  const gab = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.74, bevelEnabled: false }), mat('#fbfaf5')); gab.position.set(0, 1.3, -.87); gab.castShadow = true; chapel.add(gab);
  for (const s of [1, -1]) { const r = at(box(1.0, .07, 1.9, '#c9715a', .02), s * .42, 1.68, 0, chapel); r.rotation.z = -s * .72; }
  at(box(.4, .75, .08, '#3b82c4', .15), 0, .38, .86, chapel); at(box(.5, 1.0, .5, '#fbfaf5', .06), 0, 2.2, .5, chapel); at(box(.2, .26, .52, '#3b82c4', .08), 0, 2.3, .5, chapel);
  at(chapel, 36, 0, 16); ne.add(chapel); for (const tx of [35, 36]) for (const ty of [15, 16]) blockTile(tx, ty);
  // jangada passeando no mar
  const boat = new THREE.Group(); at(box(.6, .16, 1.6, '#c99a62', .07), 0, .05, 0, boat); at(cyl(.03, .03, 1.5, '#7a5233', 6), 0, .8, .1, boat);
  const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 1.3); sail.lineTo(.95, 0); sail.closePath();
  const sm = new THREE.Mesh(new THREE.ShapeGeometry(sail), mat('#ffffff', { side: THREE.DoubleSide })); sm.position.set(.03, .22, .1); sm.rotation.y = -Math.PI / 2; boat.add(sm); scene.add(boat);
  ui.label('Maragogi', new THREE.Vector3(41, 2, 23.5), { range: 10 });
  const ne2 = setupNE2({ scene, ui, player });
  ui.label('Praia dos Carneiros', new THREE.Vector3(36, 3.4, 16), { range: 10 });

  let burn = 0;
  const beach = {
    in: () => player.z > 11 && player.z < 27 && player.x < 100, loungers,
    update(dt, t) {
      boat.position.set(30 + Math.sin(t * .12) * 20, -.32 + Math.sin(t * 1.5) * .04, 28.4 + Math.cos(t * .2) * .4); boat.rotation.z = Math.sin(t * 1.5) * .05; boat.rotation.y = Math.cos(t * .12) > 0 ? Math.PI / 2 : -Math.PI / 2;
      // chegou do lado da espreguiçadeira: deita na hora (a Tata deita na outra)
      for (const L of loungers) {
        const d = dist(player, L.spot);
        if (d > 2) L.armed = true;
        if (L.armed && !player.lying && d < .85 && player.enabled && !player.riding) { L.armed = false; player.lying = { x: L.x, z: L.z + .15, ready: false }; player.path = null; sfx.pop(); }
      }
      // no Nordeste vai ficando vermelhinho de sol: devagar andando, bem mais deitado
      const target = !beach.in() || player.riding ? 0 : player.lying ? .9 : .3;
      burn += (target - burn) * Math.min(1, dt * (target > burn ? (player.lying ? .3 : .12) : .25));
      player.person.sunburn(burn); tata.person.sunburn(burn);
    },
  };

  /* ================= Voos: clicar no aeroporto, escolher o destino, entrar pela frente, sair pelo lado ================= */
  // Cada aeroporto tem um pátio bege (onde o avião fica) e uma pista: ele taxia do pátio até a pista (r0),
  // corre e decola no sentido dir; no pouso toca a pista lá na frente e vem rolando de volta até r0.
  const PORTS = {
    sp: { name: 'São Paulo', door: { x: 9, z: 49.6 }, inn: { x: 9, z: 48.9 }, back: { x: 14.0, z: 46.4 }, board: { x: 15.4, z: 45.6 }, patch: [16.8, 45.4], r0: [16.8, 42], dir: [-1, 0], len: 11 },
    eu: { name: 'Europe', door: { x: 117, z: 8.5 }, inn: { x: 117, z: 7.8 }, back: { x: 120.0, z: 5.9 }, board: { x: 121.7, z: 5.9 }, patch: [123.2, 5.9], r0: [123.2, 3.4], dir: [1, 0], len: 10, strip: true },
    ne: { name: 'Northeast', door: { x: 10, z: 18.5 }, inn: { x: 10, z: 17.8 }, back: { x: 13.0, z: 16.6 }, board: { x: 14.7, z: 16.9 }, patch: [16.2, 16.9], r0: [16.2, 14.8], dir: [1, 0], len: 8, strip: true },
  };
  const PARK_ROT = Math.PI;   // estacionado de nariz para a pista (norte)
  for (const p of Object.values(PORTS)) {
    const gy = tile(Math.floor(p.patch[0]), Math.floor(p.patch[1])) === 'side' ? .072 : 0;   // em cima da calçada, se for o caso
    at(box(3.7, .06, 3.3, '#d9cfbb', .02), p.patch[0], .03 + gy, p.patch[1], extra);                                                   // pátio bege
    at(box(Math.abs(p.patch[0] - p.back.x) + .4, .05, 1.1, '#d9cfbb', .02), (p.patch[0] + p.back.x) / 2 - .9, .028 + gy, p.back.z, extra);   // caminho da porta ao pátio
    at(box(.1, 1.0, .9, '#2f5fa8', .04), p.back.x - .28, .5, p.back.z, extra);                                                      // porta lateral
    at(box(1.5, .05, Math.abs(p.patch[1] - p.r0[1]), '#c9c0ad', .02), p.patch[0], .026 + gy, (p.patch[1] + p.r0[1]) / 2, extra);         // ligação pátio-pista
    if (p.strip) {  // as ilhas não têm pista no mapa: desenha uma
      const L = p.len + 3.5, cx = p.r0[0] + p.dir[0] * (L / 2 - 1.6);
      at(box(L, .05, 1.7, '#5f636c', .02), cx, .03 + gy, p.r0[1], extra);
      for (let i = 0; i < L / 1.6 - 1; i++) at(box(.6, .055, .08, '#f4efe0'), p.r0[0] + p.dir[0] * (i * 1.6 - .6), .035 + gy, p.r0[1], extra).castShadow = false;
    }
  }
  plane.position.set(PORTS.sp.patch[0], 0, PORTS.sp.patch[1]); plane.rotation.set(0, PARK_ROT, 0);
  const choice = document.getElementById('choice');
  let here = 'sp', fs = 'idle', ft = 0, armed = true, waitT = 0, from = null, to = null, eng = null, spin = 3, walkQ = [], pv = 0, leg = 0, legs = [];
  const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), C0 = new THREE.Vector3(), C1 = new THREE.Vector3(), pos = new THREE.Vector3(), nxt = new THREE.Vector3();
  const bez = (out, k) => { const u = 1 - k; return out.set(0, 0, 0).addScaledVector(P0, u * u * u).addScaledVector(C0, 3 * u * u * k).addScaledVector(C1, 3 * u * k * k).addScaledVector(P1, k * k * k); };
  const alt = k => Math.sin(Math.PI * k) ** 1.1 * 7.5;
  const turnTo = (yaw, dt, k = 5) => { const d = Math.atan2(Math.sin(yaw - plane.rotation.y), Math.cos(yaw - plane.rotation.y)); plane.rotation.y += d * Math.min(1, dt * k); return Math.abs(d); };
  // anda sozinho por uma lista de pontos (sem colisão: é caminho de dentro do aeroporto)
  const autoWalk = dt => {
    player.lock(.3);
    if (!walkQ.length) return true;
    const p = walkQ[0], dx = p.x - player.x, dz = p.z - player.z, d = Math.hypot(dx, dz);
    if (d < .1) { walkQ.shift(); return !walkQ.length; }
    const s = Math.min(d, 3.6 * dt); player.x += dx / d * s; player.z += dz / d * s;
    player.heading += Math.atan2(Math.sin(Math.atan2(dx, dz) - player.heading), Math.cos(Math.atan2(dx, dz) - player.heading)) * Math.min(1, dt * 12); player.walkAnim = 1;
    return false;
  };
  // um trecho no chão: 'taxi' devagar, 'roll' acelerando para decolar, 'brake' freando depois do pouso
  const ground = (L, dt) => {
    const dx = L.to[0] - plane.position.x, dz = L.to[1] - plane.position.z, d = Math.hypot(dx, dz);
    const off = d > .05 ? turnTo(Math.atan2(dx, dz), dt, L.mode === 'taxi' ? 4 : 10) : 0;
    if (L.mode === 'roll') pv = Math.min(15, pv + 9 * dt);
    else if (L.mode === 'brake') pv = Math.max(2.6, Math.min(pv, 2.6 + d * 1.5));
    else pv += ((off > .5 ? .6 : 2.8) - pv) * Math.min(1, dt * 4);
    const s = Math.min(d, pv * dt);
    if (d > 0) { plane.position.x += dx / d * s; plane.position.z += dz / d * s; }
    plane.position.y = 0; plane.rotation.x *= 1 - Math.min(1, dt * 6); plane.rotation.z *= 1 - Math.min(1, dt * 6);
    return d < .06;
  };
  const flight = {
    get state() { return fs; }, get here() { return here; }, get leg() { return legs[leg] && legs[leg].mode; },
    go(dest) {
      if (fs !== 'menu' || dest === here || !PORTS[dest]) return;
      choice.classList.remove('on'); from = PORTS[here]; to = PORTS[dest]; flight.dest = dest; player.lying = null;
      fs = 'enter'; ft = 0; walkQ = [{ ...from.door }, { ...from.inn }]; sfx.blip(990);
    },
    update(dt, t) {
      ft += dt;
      const port = PORTS[here], d = dist(player, port.door);
      if (d > 2.6 && fs === 'idle') armed = true;
      waitT = (fs === 'idle' && armed && d < 1.1 && !player.moving && player.enabled && !player.riding) ? waitT + dt : 0;
      if (waitT > .35) {
        fs = 'menu'; armed = false; waitT = 0; sfx.blip(880);
        choice.innerHTML = '<h2>Where to?</h2>';
        Object.entries(PORTS).filter(([k]) => k !== here).forEach(([k, p], i) => { const b = document.createElement('button'); b.textContent = `${i + 1} · ${p.name}`; b.dataset.dest = k; b.onclick = () => flight.go(k); choice.append(b); });
        choice.classList.add('on');
      }
      if (fs === 'menu' && d > 1.8) { fs = 'idle'; choice.classList.remove('on'); }
      spin += ((fs === 'fly' || fs === 'toPlane' ? 45 : fs === 'idle' ? 3 : 20) - spin) * Math.min(1, dt * 2.5); plane.userData.prop.rotation.z += spin * dt;

      if (fs === 'enter' && autoWalk(dt)) { fs = 'inside'; ft = 0; player.riding = true; sfx.pop(); }                 // entrou pela porta da frente
      else if (fs === 'inside' && ft > .7) { fs = 'toPlane'; player.x = from.back.x; player.z = from.back.z; player.riding = false; walkQ = [{ ...from.board }]; sfx.pop(); }   // saiu pelo lado
      else if (fs === 'toPlane' && autoWalk(dt)) {
        fs = 'fly'; ft = 0; pv = 0; leg = 0; player.riding = true; sfx.pop(); eng = sfx.engine();
        const lift = [from.r0[0] + from.dir[0] * from.len, from.r0[1] + from.dir[1] * from.len], touch = [to.r0[0] + to.dir[0] * to.len, to.r0[1] + to.dir[1] * to.len];
        legs = [{ mode: 'taxi', to: from.r0 }, { mode: 'roll', to: lift }, { mode: 'air' }, { mode: 'brake', to: to.r0 }, { mode: 'taxi', to: to.patch }, { mode: 'park' }];
        P0.set(lift[0], 0, lift[1]); P1.set(touch[0], 0, touch[1]);
        C0.copy(P0).add(new THREE.Vector3(from.dir[0], 0, from.dir[1]).multiplyScalar(9));
        C1.copy(P1).add(new THREE.Vector3(to.dir[0], 0, to.dir[1]).multiplyScalar(9));      // chega no sentido contrário ao da decolagem
      } else if (fs === 'fly') {
        const L = legs[leg];
        if (L.mode === 'air') {
          L.t = (L.t || 0) + dt; const k = clamp(L.t / 6.2, 0, 1), e = k * (.25 + k * (2.25 - 1.5 * k));   // sai e chega com velocidade, sem parar no ar
          bez(pos, e); pos.y = alt(e); bez(nxt, Math.min(1, e + .01)); nxt.y = alt(Math.min(1, e + .01)); plane.position.copy(pos);
          if (e < .99) { const dx = nxt.x - pos.x, dy = nxt.y - pos.y, dz = nxt.z - pos.z, yaw = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(yaw - plane.rotation.y), Math.cos(yaw - plane.rotation.y)); plane.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)) * .8, yaw, clamp(-turn * 6, -.5, .5), 'YXZ'); }
          if (k >= 1) { leg++; pv = 11; here = flight.dest; sfx.clop(); }
        } else if (L.mode === 'park') { if (turnTo(PARK_ROT, dt, 4) < .04) leg++; }
        else if (ground(L, dt)) leg++;
        player.x = plane.position.x; player.z = plane.position.z;
        if (eng) eng.set(.7, L.mode === 'taxi' || L.mode === 'park' ? 3 : L.mode === 'air' ? 12 : 5 + pv * .5);
        if (leg >= legs.length) {
          plane.rotation.set(0, PARK_ROT, 0); if (eng) { eng.stop(); eng = null; }
          fs = 'fromPlane'; player.x = to.board.x; player.z = to.board.z; player.riding = false; walkQ = [{ ...to.back }]; sfx.pop();
        }
      } else if (fs === 'fromPlane' && autoWalk(dt)) { fs = 'inside2'; ft = 0; player.riding = true; sfx.pop(); }
      else if (fs === 'inside2' && ft > .7) { fs = 'out'; player.x = to.inn.x; player.z = to.inn.z; player.riding = false; walkQ = [{ x: to.door.x, z: to.door.z + .5 }]; sfx.pop(); }
      else if (fs === 'out' && autoWalk(dt)) { fs = 'idle'; armed = false; player.heading = 0; }
      if (fs !== 'fly') plane.position.y = Math.sin(t * 2.2) * .012;
    },
  };
  addEventListener('keydown', e => { if (fs !== 'menu') return; const b = choice.querySelectorAll('button')[e.code === 'Digit1' || e.code === 'Numpad1' ? 0 : e.code === 'Digit2' || e.code === 'Numpad2' ? 1 : -1]; if (b) flight.go(b.dataset.dest); });

  const api = {
    europe, beach, flight, bat, look: 'default',
    targets: [
      { group: euAir, to: PORTS.eu.door }, { group: neAir, to: PORTS.ne.door },
      ...loungers.map(L => ({ group: L.pair, to: L.spot })),
      ...e2.targets, ...ne2.targets, ...bat.targets,
    ],
    update(dt, t) {
      flight.update(dt, t); europe.update(dt, t); e2.update(dt, t); bat.update(dt, t); ne2.update(dt, t); beach.update(dt, t);
      // roupa: de banho deitado na praia; sobretudo, cachecol e óculos escuros no frio da Europa
      const inWater = tile(Math.floor(player.x), Math.floor(player.z)) === 'shallow';   // na água rasa: roupa de banho
      // no Nordeste: roupa de banho o tempo todo; ao entrar no aeroporto para voar, volta a roupa normal
      void inWater; const look = api.matrix ? 'matrix' : beach.in() && !player.riding && (fs === 'idle' || fs === 'menu') ? 'beach' : europe.in() && !player.riding ? 'europe' : 'default';
      if (look !== api.look) { api.look = look; player.person.outfit(look); tata.person.outfit(look); if (look !== 'default') sfx.pop(); }
    },
  };
  return api;
}
