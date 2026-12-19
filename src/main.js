import '@fontsource/press-start-2p';
import './style.css';
import * as THREE from 'three';
import { place, findPath, nearestWalkable, walkable } from './world/map.js';
import { buildTerrain, buildPlaceholders } from './world/terrain.js';
import { createPerson, LOOKS } from './person.js';
import { Player } from './player.js';
import { UI } from './ui.js';
import { setupBarueri } from './barueri/index.js';
import { setupSaoPaulo } from './saopaulo/index.js';
import { setupStorage } from './seeds/storage.js';
import { setupSeedsHQ } from './seeds/hq.js';
import { setupRio } from './rio/index.js';
import { setupIslands, ISLAND_PLACES } from './islands/index.js';
import { initAudio, audio, sfx } from './audio/audio.js';
import { music } from './audio/music.js';
import { clamp, damp, lerp } from './util.js';
import { setupCV } from './cv.js';
import { applyStyle } from './styles.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const SKY = '#a6dcf2';
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 48, 120);

const camera = new THREE.PerspectiveCamera(32, 1, .5, 400);

const hemi = new THREE.HemisphereLight('#dff2ff', '#9bbf7a', 1.55); scene.add(hemi);
const skyClear = new THREE.Color(SKY), skyRain = new THREE.Color('#7f8b9a');
const sun = new THREE.DirectionalLight('#fff0d0', 2.5);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
const SUN_DIR = new THREE.Vector3(-14, 30, 16);

const terrain = buildTerrain(scene);
buildPlaceholders(scene, new Set(['Home', 'Lumber Mill', 'English School', 'Airport', 'Pizza Tomate', 'Storage Unit', 'Seeds HQ', 'Christ the Redeemer', ...ISLAND_PLACES]));

const start = place('Start');
const player = new Player(createPerson(LOOKS.angelo), start.x + .5, start.y + .5);
scene.add(player.obj);

const ui = new UI(camera);
const barueri = setupBarueri({ scene, ui, player });
const saopaulo = setupSaoPaulo({ scene, ui, player });
const storage = setupStorage({ scene, ui, player });
const hq = setupSeedsHQ({ scene, player });
const rio = setupRio({ scene, ui, player });
const islands = setupIslands({ scene, ui, player, plane: saopaulo.plane, tata: saopaulo.girl.npc });
const targets = [...barueri.targets, ...saopaulo.targets, ...storage.targets, ...hq.targets, ...islands.targets];
const regionEl = document.getElementById('region');
const regionOf = (x, z) => z < 19 ? 'Europe' : z < 38 ? 'Northeast · Brazil' : z < 39 ? '' : x < 30 && z < 61 ? 'São Paulo' : x >= 37 && x <= 67 && z >= 62 ? 'Barueri · hometown' : x >= 30 && x < 67 && z < 62 ? 'Seeds' : x >= 67 ? 'Rio de Janeiro' : '';

/* ---------- câmera: de cima, na diagonal, seguindo o bonequinho ---------- */
const cam = { zoom: 19, el: 51 * Math.PI / 180, az: 9 * Math.PI / 180, tx: barueri.focus.x, tz: barueri.focus.z, blend: 0 };
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
addEventListener('wheel', e => { cam.zoom = clamp(cam.zoom * (1 + Math.sign(e.deltaY) * .08), 9, 44); }, { passive: true });

/* ---------- clique para andar ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || !player.enabled) return;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  if (ray.intersectObject(player.obj, true).length && rio.beach.click()) return;
  if (islands.europe.click(ray)) return;
  let to = null;
  for (const t of targets) if (ray.intersectObject(t.group, true).length) { to = t.to; if (t.onClick) t.onClick(); break; }
  if (!to && ray.ray.intersectPlane(ground, hit)) to = { x: hit.x, z: hit.z };
  if (!to) return;
  if (!walkable(to.x, to.z)) { const n = nearestWalkable(to.x, to.z, 6); if (!n) return; to = { x: n.tx + .5, z: n.ty + .5 }; }
  const path = findPath(player.x, player.z, to.x, to.z);
  if (path) { player.goTo(path); sfx.blip(990); }
});

/* ---------- Press Start ---------- */
const title = document.getElementById('title'), hud = document.getElementById('hud'), hint = document.getElementById('hint'), muteBtn = document.getElementById('mute');
let started = false;
function begin() {
  if (started) return; started = true;
  initAudio(); sfx.start(); setTimeout(() => music.start(), 450);
  title.classList.add('off'); hud.hidden = false; hint.hidden = false;
  ui.enabled = true; player.enabled = true;
}
// CV simples: sempre a um clique (no HUD, na tela inicial, ou pelo endereço terminando em #cv)
const cv = setupCV({ onOpen() { player.keys.clear(); player.cvPause = true; }, onClose() { player.cvPause = false; } });
document.getElementById('cvBtn').addEventListener('click', e => { cv.show(); e.currentTarget.blur(); });
document.getElementById('cvLink').addEventListener('click', e => { e.stopPropagation(); cv.show(); });
if (location.hash === '#cv') cv.show();
addEventListener('hashchange', () => { if (location.hash === '#cv' && !cv.open) cv.show(); });
title.addEventListener('click', begin);
addEventListener('keydown', e => {
  if (cv.open) return;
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
  plBox.classList.toggle('on', on); phonesBtn.classList.toggle('on', on); phonesBtn.blur();
  player.person.headphones(on); music.duck(on); if (on) sfx.pop();
  plFrame.innerHTML = on ? `<iframe title="Angelo's playlist on Spotify" src="https://open.spotify.com/embed/playlist/${PLAYLIST}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : '';
}
phonesBtn.addEventListener('click', () => togglePhones());
document.getElementById('plClose').addEventListener('click', () => togglePhones(false));
const runBtn = document.getElementById('run');
function toggleRun() { player.runLock = !player.runLock; runBtn.textContent = player.runLock ? 'RUN ON' : 'RUN OFF'; runBtn.classList.toggle('on', player.runLock); runBtn.blur(); }
runBtn.addEventListener('click', toggleRun);

// estilos visuais de teste: ?style=facet | toon | pixel (sem parâmetro = o estilo oficial, arredondado)
const draw = applyStyle(new URLSearchParams(location.search).get('style'), { renderer, scene, camera, canvas });

/* ---------- loop ---------- */
const clock = new THREE.Clock(), look = new THREE.Vector3(), off = new THREE.Vector3();
let t = 0, camLift = 0;
function frame() { step(Math.min(clock.getDelta(), .05)); requestAnimationFrame(frame); }
function step(dt) {
  t += dt;
  player.update(dt);
  barueri.update(dt, t, camera);
  saopaulo.update(dt, t, camera);
  storage.update(dt, t);
  hq.update(dt, t);
  rio.update(dt, t);
  islands.update(dt, t);
  // tempo: fecha quando chove no Cristo
  sun.intensity = 2.5 - rio.rain * 1.9; hemi.intensity = 1.55 - rio.rain * .55;
  scene.background.copy(skyClear).lerp(skyRain, rio.rain); scene.fog.color.copy(scene.background);
  const rg = regionOf(player.x, player.z); if (regionEl.textContent !== rg) regionEl.textContent = rg;
  music.setTrack(rg === 'Rio de Janeiro' && !player.riding ? 'samba' : 'main');   // no Rio toca um sambinha
  terrain.update(t);
  if (player.moved && !hint.classList.contains('off')) hint.classList.add('off');

  // antes do start a câmera passeia em volta de Barueri; depois desce até o bonequinho
  cam.blend = damp(cam.blend, started ? 1 : 0, 2.2, dt);
  cam.tx = damp(cam.tx, player.x, 5, dt); cam.tz = damp(cam.tz, player.z - .6, 5, dt);
  const az = lerp(Math.sin(t * .15) * .9, cam.az, cam.blend), zoom = lerp(27, cam.zoom, cam.blend), el = lerp(.72, cam.el, cam.blend);
  look.set(lerp(barueri.focus.x, cam.tx, cam.blend), .5, lerp(barueri.focus.z, cam.tz, cam.blend));
  off.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(zoom);
  camLift = damp(camLift, islands.flight.state === 'fly' ? saopaulo.plane.position.y : 0, 4, dt); look.y += camLift;   // no voo, a câmera sobe junto com o avião
  camera.position.copy(look).add(off); camera.lookAt(look);

  sun.target.position.copy(look); sun.position.copy(look).add(SUN_DIR);
  ui.update(dt, player);
  draw();
}
frame();

if (import.meta.env.DEV) window.__world = { player, cam, begin, scene, camera, barueri, saopaulo, storage, hq, rio, islands, ui, music, run(sec) { for (let i = 0; i < sec * 60; i++) step(1 / 60); } };
