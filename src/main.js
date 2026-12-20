import '@fontsource/press-start-2p';
import './style.css';
import * as THREE from 'three';
import { place, findPath, nearestWalkable, walkable } from './world/map.js';
import { buildTerrain, buildPlaceholders } from './world/terrain.js';
import { buildStreet } from './world/street.js';
import { createPerson, LOOKS } from './person.js';
import { Player } from './player.js';
import { UI } from './ui.js';
import { setupBarueri } from './barueri/index.js';
import { setupSaoPaulo } from './saopaulo/index.js';
import { setupStorage } from './seeds/storage.js';
import { setupSeedsHQ } from './seeds/hq.js';
import { setupRio } from './rio/index.js';
import { setupIslands, ISLAND_PLACES } from './islands/index.js';
import { initAudio, audio, sfx, unlockClips } from './audio/audio.js';
import { music } from './audio/music.js';
import { clamp, damp, lerp } from './util.js';
import { setupCV } from './cv.js';
import { setupMap } from './mapview.js';
import { setupSorocaba } from './sorocaba/index.js';
import { applyStyle } from './styles.js';
import { setupFX } from './fx.js';
import { setupDayNight } from './daynight.js';
import { setupHints } from './hints.js';
import { setupMatrix } from './matrix.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
// celular: menos pixels e sombra menor, para não travar
const TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (TOUCH) document.body.classList.add('touch');
renderer.setPixelRatio(Math.min(devicePixelRatio, TOUCH ? 1.5 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;

const SKY = '#bfe2ee';   // céu de fim de tarde: azul mais claro e quente
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 48, 120);

const camera = new THREE.PerspectiveCamera(32, 1, .5, 400);

// luz de fim de tarde: sol mais baixo e dourado, sombras compridas e macias, céu devolvendo um azulado nas sombras
const HEMI = 1.6, SUN = 2.3;
const hemi = new THREE.HemisphereLight('#dce8ff', '#9a86d8', HEMI); scene.add(hemi);
const skyClear = new THREE.Color(SKY), skyRain = new THREE.Color('#7f8b9a');
const sun = new THREE.DirectionalLight('#ffd6bd', SUN);
sun.castShadow = true; sun.shadow.mapSize.set(TOUCH ? 1024 : 2048, TOUCH ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = TOUCH ? 2 : 4; sun.shadow.blurSamples = 16;
scene.add(sun, sun.target);
const SUN_DIR = new THREE.Vector3(-24, 22, 15);
const dayNight = setupDayNight(scene);   // ciclo de dia e noite (postes acendem à noite)
const SUN_DAY_COLOR = new THREE.Color('#ffd6bd'), HEMI_DAY_COLOR = new THREE.Color('#dce8ff'); let indoorK = 0;

const terrain = buildTerrain(scene);
buildStreet(scene);
buildPlaceholders(scene, new Set(['Home', 'Lumber Mill', 'English School', 'Airport', 'Pizza Tomate', 'Storage Unit', 'Seeds HQ', 'Christ the Redeemer', ...ISLAND_PLACES]));

const start = place('Start');
const player = new Player(createPerson(LOOKS.angelo), start.x + .5, start.y + .5);
scene.add(player.obj);

const ui = new UI(camera);
const barueri = setupBarueri({ scene, ui, player });
const saopaulo = setupSaoPaulo({ scene, ui, player });
barueri.family.girl = saopaulo.girl;   // a Maira e a mãe também abraçam a Tata
const storage = setupStorage({ scene, ui, player });
const hq = setupSeedsHQ({ scene, player });
// legendas com o nome de cada prédio (aparecem quando o bonequinho chega perto)
for (const [t, x, y, z] of [['Home', 46.5, 3.0, 67.7], ['WoodPecker', 54, 3.6, 67.4], ['Oxford Institute', 35.6, 5.2, 73.5], ['Pizza Tomate', 12, 5.4, 58], ['Airport', 9, 3.2, 46.6], ['Seeds HQ', 46.5, 5.6, 45.1], ['Storage Unit', 47, 2.7, 58]])
  ui.label(t, new THREE.Vector3(x, y, z), { range: 12 });
const rio = setupRio({ scene, ui, player });
const islands = setupIslands({ scene, ui, player, plane: saopaulo.plane, tata: saopaulo.girl.npc, girl: saopaulo.girl });
const soro = setupSorocaba({ scene, ui, player, girl: saopaulo.girl });
const targets = [...barueri.targets, ...saopaulo.targets, ...storage.targets, ...hq.targets, ...islands.targets, ...soro.targets];
const regionEl = document.getElementById('region');
const regionOf = (x, z) => x > 146 && x < 182 && z > 39 && z < 61 ? 'Casa Batlló · ' + (islands.bat ? islands.bat.floorName : 'Barcelona') : z >= 82 ? (x < 25 ? 'Home · Sorocaba' : 'Sorocaba') : z < 22 && x > 100 ? 'Europe' : z < 38 ? 'Northeast · Brazil' : z < 39 ? '' : x < 30 && z < 61 ? 'São Paulo' : x >= 37 && x <= 67 && z >= 62 ? 'Barueri · hometown' : x >= 30 && x < 67 && z < 62 ? 'Seeds' : x >= 95 ? 'Rio de Janeiro' : '';
const hints = setupHints({ player, regionOf });   // botão de dica: cardzinho do Nono no canto

/* ---------- câmera: de cima, na diagonal, seguindo o bonequinho ---------- */
const cam = { zoom: 19, el: 51 * Math.PI / 180, az: 9 * Math.PI / 180, tx: barueri.focus.x, tz: barueri.focus.z, blend: 0 };
let portraitK = 1;   // em tela em pé a câmera afasta um pouco, para caber mais mundo dos lados
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); portraitK = camera.aspect < 1 ? 1 + (1 - camera.aspect) * .75 : 1; }
addEventListener('resize', resize); resize();
addEventListener('wheel', e => { cam.zoom = clamp(cam.zoom * (1 + Math.sign(e.deltaY) * .08), 9, 44); }, { passive: true });

/* ---------- clique para andar ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
let down = null;
// dois dedos: pinça para aproximar ou afastar
const fingers = new Map(); let pinch = 0, pinched = false;
const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !document.body.classList.contains('touch')) document.body.classList.add('touch');
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 2) { pinch = spread(); pinched = true; } else if (fingers.size === 1) pinched = false;
  down = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointermove', e => {
  if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 2) { const d = spread(); if (pinch > 0 && d > 0) cam.zoom = clamp(cam.zoom * pinch / d, 9, 44); pinch = d; }
});
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(n, e => fingers.delete(e.pointerId));
let luvBubble = null; const luvHead = new THREE.Vector3();
canvas.addEventListener('pointerup', e => {
  if (pinched || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 14 : 8) || !player.enabled) return;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  if (ray.intersectObject(player.obj, true).length && regionOf(player.x, player.z) === 'Rio de Janeiro' && rio.beach.click()) return;
  // clicou no Angelo com a Tata junto (fora do Rio): ele fala "luv u"
  if (ray.intersectObject(player.obj, true).length && saopaulo.girl.state === 'with' && saopaulo.girl.npc.scale === 1 && regionOf(player.x, player.z) !== 'Rio de Janeiro') {
    if (!(luvBubble && ui.items.includes(luvBubble))) { sfx.heart(); luvBubble = ui.bubble('luv u', () => luvHead.set(player.x, player.y + 1.25, player.z), { hold: 1.6, speed: 0 }); }
    return;
  }
  if (islands.europe.click(ray)) return;
  let to = null;
  for (const t of targets) if (ray.intersectObject(t.group, true).length) { to = t.to; if (t.onClick) t.onClick(); break; }
  if (!to && ray.ray.intersectPlane(ground, hit)) to = { x: hit.x, z: hit.z };
  if (!to) return;
  if (!walkable(to.x, to.z)) { const n = nearestWalkable(to.x, to.z, 6); if (!n) return; to = { x: n.tx + .5, z: n.ty + .5 }; }
  const path = soro.inside ? soro.findPath(player.x, player.z, to.x, to.z) : islands.bat && islands.bat.inside ? islands.bat.findPath(player.x, player.z, to.x, to.z) : findPath(player.x, player.z, to.x, to.z);   // dentro do apartamento: caminho fino, desviando de paredes e móveis
  if (path) { player.goTo(path); sfx.blip(990); }
});

/* ---------- direcional de toque ---------- */
{
  const stick = document.getElementById('stick'), knob = document.getElementById('knob'); let id = null;
  const move = e => {
    const r = stick.getBoundingClientRect(), R = r.width / 2 - 14; let x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; }
    knob.style.transform = `translate(${x}px, ${y}px)`;
    const dead = .18, nx = x / R, ny = y / R; player.joy = Math.hypot(nx, ny) < dead ? { x: 0, z: 0 } : { x: nx, z: ny };
  };
  const end = e => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; player.joy = { x: 0, z: 0 }; };
  stick.addEventListener('pointerdown', e => { id = e.pointerId; stick.setPointerCapture(id); move(e); e.preventDefault(); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
}

/* ---------- Press Start ---------- */
const title = document.getElementById('title'), hud = document.getElementById('hud'), hint = document.getElementById('hint'), muteBtn = document.getElementById('mute');
let started = false;
function begin() {
  if (started) return; started = true;
  initAudio(); unlockClips(); sfx.start(); setTimeout(() => music.start(), 450);
  document.body.classList.add('playing'); if (TOUCH) hint.textContent = 'TAP to walk · or use the stick';
  title.classList.add('off'); hud.hidden = false; hint.hidden = false;
  ui.enabled = true; player.enabled = true;
}
// CV simples: sempre a um clique (no HUD, na tela inicial, ou pelo endereço terminando em #cv)
// saiu do CV com o Matrix ligado: o mundo vira Matrix e aparece um agente para a briga
const matrix = setupMatrix({ scene, player, girl: saopaulo.girl, islands });
const cv = setupCV({ onOpen() { player.keys.clear(); player.cvPause = true; }, onClose(wasMatrix) { player.cvPause = false; if (wasMatrix && player.enabled) matrix.start(); } });
document.getElementById('cvBtn').addEventListener('click', e => { cv.show(); e.currentTarget.blur(); });
// mapa com a história do Angelo
const map = setupMap({ renderer, scene, canvas, onOpen() { player.keys.clear(); player.cvPause = true; }, onClose() { player.cvPause = false; } });
document.getElementById('mapBtn').addEventListener('click', e => { map.show(); e.currentTarget.blur(); });
document.getElementById('cvLink').addEventListener('click', e => { e.stopPropagation(); cv.show(); });
if (location.hash === '#cv') cv.show();
addEventListener('hashchange', () => { if (location.hash === '#cv' && !cv.open) cv.show(); });
title.addEventListener('click', begin);
addEventListener('keydown', e => {
  if (cv.open || map.open) return;
  if (!started && (e.code === 'Enter' || e.code === 'Space')) begin();
  else if (e.code === 'KeyM') toggleMute();
  else if (e.code === 'KeyR') toggleRun();
});
function toggleMute() { if (!audio.ctx) return; muteBtn.textContent = audio.toggle() ? '♪ OFF' : '♪ ON'; }
muteBtn.addEventListener('click', toggleMute);
// botão do fone: o bonequinho coloca o fone e abre a playlist do Angelo (o Spotify só é carregado no clique)
const PLAYLIST = '5EMtBK5otZfl8Aaav79oyR';
const phonesBtn = document.getElementById('phones'), plBox = document.getElementById('playlist'), plFrame = document.getElementById('plFrame');
document.getElementById('plOpen').href = `https://open.spotify.com/playlist/${PLAYLIST}`;
function togglePhones(on = !plBox.classList.contains('on')) {
  plBox.classList.toggle('on', on); phonesBtn.classList.toggle('on', on); phonesBtn.blur(); plBox.classList.remove('min'); document.getElementById('plMin').textContent = '▾';
  player.person.headphones(on); music.duck(on); if (on) sfx.pop();
  plFrame.innerHTML = on ? `<iframe title="Angelo's playlist on Spotify" src="https://open.spotify.com/embed/playlist/${PLAYLIST}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : '';
}
phonesBtn.addEventListener('click', () => togglePhones());
document.getElementById('plClose').addEventListener('click', () => togglePhones(false));
// minimizar: some o quadro do Spotify mas a música continua tocando
const plMin = document.getElementById('plMin');
const setMin = m => { plBox.classList.toggle('min', m); plMin.textContent = m ? '▴' : '▾'; };
plMin.addEventListener('click', () => setMin(!plBox.classList.contains('min')));
// no celular, o quadro recolhe sozinho assim que a pessoa volta a jogar (toca no mundo ou no direcional)
for (const el of [canvas, document.getElementById('stick')]) el.addEventListener('pointerdown', () => { if (document.body.classList.contains('touch') && plBox.classList.contains('on')) setMin(true); });
const runBtn = document.getElementById('run');
function toggleRun() { player.runLock = !player.runLock; runBtn.textContent = player.runLock ? 'RUN ON' : 'RUN OFF'; runBtn.classList.toggle('on', player.runLock); runBtn.blur(); }
runBtn.addEventListener('click', toggleRun);

// estilos visuais de teste: ?style=facet | toon | pixel (sem parâmetro = o estilo oficial, arredondado)
const styleName = new URLSearchParams(location.search).get('style');
// efeitos de luz (brilho e maquete) só no computador e no estilo oficial; ?fx=0 desliga para comparar
const fx = !styleName && !TOUCH && new URLSearchParams(location.search).get('fx') !== '0' ? setupFX({ renderer, scene, camera }) : null;
const draw = fx ? fx.render : applyStyle(styleName, { renderer, scene, camera, canvas });

/* ---------- loop ---------- */
const clock = new THREE.Clock(), look = new THREE.Vector3(), off = new THREE.Vector3();
let t = 0, camLift = 0, cardShift = 0;
const cardEl = document.getElementById('card');
// com o CV aberto o mundo para de desenhar (deixa o CV e o Matrix leves)
function frame() { requestAnimationFrame(frame); const dt = Math.min(clock.getDelta(), .05); if (!cv.open && !map.open) step(dt); }
function step(dt) {
  t += dt;
  player.update(dt);
  // com a Tata junto e a playlist tocando, ela também põe o fone (rosa) e balança a cabeça
  saopaulo.girl.npc.person.headphones(player.person.listening && saopaulo.girl.state === 'with');
  barueri.family.night = dayNight.night;   // à noite o pai entra na madeireira
  barueri.update(dt, t, camera);
  saopaulo.update(dt, t, camera);
  storage.update(dt, t);
  hq.update(dt, t);
  rio.update(dt, t);
  islands.update(dt, t); soro.update(dt, t);
  hints && hints.update(dt, t);
  matrix.update(dt, t);
  // tempo: fecha quando chove no Cristo
  dayNight.update(dt, skyClear);
  // dentro do apartamento e da Casa Batlló a luz está acesa: lá dentro continua claro mesmo de noite
  indoorK = damp(indoorK, soro.inside || (islands.bat && islands.bat.inside) ? 1 : 0, 6, dt);
  const nightK = dayNight.night * (1 - indoorK);
  sun.intensity = (SUN - rio.rain * 2.4) * (1 - nightK * .72); hemi.intensity = (HEMI - rio.rain * .35) * (1 - nightK * .5);
  sun.color.copy(dayNight.sunColor).lerp(SUN_DAY_COLOR, indoorK); hemi.color.copy(dayNight.hemiColor).lerp(HEMI_DAY_COLOR, indoorK);
  scene.background.copy(dayNight.sky).lerp(skyRain, rio.rain * (1 - dayNight.night)); scene.fog.color.copy(scene.background);
  const rg = regionOf(player.x, player.z); if (regionEl.textContent !== rg) regionEl.textContent = rg;
  music.setTrack(rg === 'Rio de Janeiro' && !player.riding ? 'samba' : 'main');   // no Rio toca um sambinha
  terrain.update(t);
  if (player.moved && !hint.classList.contains('off')) hint.classList.add('off');

  // antes do start a câmera passeia em volta de Barueri; depois desce até o bonequinho
  cam.blend = damp(cam.blend, started ? 1 : 0, 2.2, dt);
  // dentro do apartamento a câmera fica mais no meio da planta, para ver a casa toda
  const inApt = soro.inside, inBat = !!(islands.bat && islands.bat.inside);
  const ftx = inApt ? lerp(player.x, 11.5, .55) : inBat ? lerp(player.x, islands.bat.center.x, .45) : player.x, ftz = inApt ? lerp(player.z, 94.6, .45) : inBat ? lerp(player.z, islands.bat.center.z, .4) : player.z - .6;
  cam.tx = damp(cam.tx, ftx, 5, dt); cam.tz = damp(cam.tz, ftz, 5, dt);
  const az = lerp(Math.sin(t * .15) * .9, cam.az, cam.blend), zoom = lerp(27, cam.zoom, cam.blend) * portraitK, el = lerp(.72, cam.el, cam.blend);
  look.set(lerp(barueri.focus.x, cam.tx, cam.blend), .5, lerp(barueri.focus.z, cam.tz, cam.blend));
  off.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(zoom);
  // em tela estreita o cartão de projeto fica em cima: a câmera sobe um pouco para o bonequinho aparecer embaixo dele
  cardShift = damp(cardShift, innerWidth < 900 && cardEl.classList.contains('on') ? 4.2 : 0, 5, dt); look.z -= cardShift;
  camLift = damp(camLift, islands.flight.state === 'fly' ? saopaulo.plane.position.y : 0, 4, dt); look.y += camLift;   // no voo, a câmera sobe junto com o avião
  camera.position.copy(look).add(off); camera.lookAt(look);

  sun.target.position.copy(look); sun.position.copy(look).add(SUN_DIR);
  ui.update(dt, player);
  draw();
}
frame();

if (import.meta.env.DEV) window.__world = { dayNight, player, cam, soro, begin, scene, camera, barueri, saopaulo, storage, hq, rio, islands, ui, music, run(sec) { for (let i = 0; i < sec * 60; i++) step(1 / 60); } };
