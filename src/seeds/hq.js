// Seeds HQ: prédio de verdade. Clicou nele (ou chegou na porta): cai um monte de livro do topo;
// cada livro que fica na praça é um material ou app feito na Seeds. NDA: só o tipo de coisa e o resultado,
// com telas genéricas recriadas (src/seeds/shots.js), sem dados reais nem detalhes internos.
import * as THREE from 'three';
import { box, at, mat, sign } from '../util.js';
import { sfx } from '../audio/audio.js';
import { SHOTS } from './shots.js';

const GREEN = '#2f9e5b';
const BOOKS = [
  { title: 'Operations hub', shots: 'hub', color: '#2f9e5b', text: 'An internal management system that unifies every team and workflow, so the owner follows the whole company in real time without asking for reports.', tags: ['TypeScript', 'Vue 3', 'Node.js', 'PostgreSQL'] },
  { title: 'Learning platform', shots: 'lms', color: '#3b82c4', text: 'A virtual learning environment for partner schools, designed for students who often only have a phone. In progress.', tags: ['Product design', 'Research', 'Prototype'] },
  { title: 'Lesson studio', shots: 'studio', color: '#8e6bd8', text: 'A tool that turns raw content into interactive lesson pages students answer on their phone, with automatic correction.', tags: ['Python', 'JavaScript', 'HTML & CSS'] },
  { title: 'Automated book layout', shots: 'layout', color: '#e07a3f', text: 'Tools that turn written content into print-ready book pages in Adobe InDesign, automatically.', tags: ['Adobe InDesign', 'Scripting', 'Automation'] },
  { title: 'People & hiring', shots: 'people', color: '#e45d8f', text: 'Leading a 12-person in-house team (designers, pedagogical and social media) plus a freelance network of up to 30 people, including interviews and hiring.', tags: ['Leadership', 'Recruiting', 'Training'] },
  { title: 'Content quality', shots: 'quality', color: '#f2b134', text: 'Managing the pedagogical team and the quality of every piece of educational content, from the first draft to the printed book.', tags: ['Operations', 'Process', 'Quality'] },
];

function bookMesh(color) {
  const b = new THREE.Group();
  at(box(.36, .46, .1, color, .02), 0, 0, 0, b); at(box(.33, .42, .075, '#fbf8ef', .005), .018, 0, 0, b);
  at(box(.04, .46, .105, new THREE.Color(color).offsetHSL(0, 0, -.12).getStyle(), .01), -.165, 0, 0, b);
  at(box(.18, .05, .104, '#ffffff', .01), .02, .1, 0, b).castShadow = false;
  return b;
}

export function setupSeedsHQ({ scene, player }) {
  const g = new THREE.Group(); scene.add(g);
  const x0 = 41.4, x1 = 51.6, zb = 41.5, zf = 48.7, cx = 46.5, cz = (zb + zf) / 2, FL = 1.45, H = FL * 3;
  // três andares, com faixa de vidro na frente e nos lados
  at(box(x1 - x0, H + .2, zf - zb, '#f1efe8', .14), cx, H / 2 - .1, cz, g);
  for (let f = 0; f < 3; f++) {
    at(box(x1 - x0 + .12, .16, zf - zb + .12, f === 2 ? GREEN : '#dcd8cc', .06), cx, FL * (f + 1), cz, g);
    for (let i = 0; i < 6; i++) { if (f === 0 && (i === 2 || i === 3)) continue; at(box(1.15, .82, .08, '#9fd3ee', .04, { roughness: .25 }), x0 + 1.05 + i * 1.62, FL * f + .78, zf + .01, g); at(box(.05, .82, .09, '#ffffff'), x0 + 1.05 + i * 1.62, FL * f + .78, zf + .02, g); }
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) at(box(.08, .82, 1.1, '#9fd3ee', .04, { roughness: .25 }), cx + sx * (x1 - x0) / 2, FL * f + .78, zb + 1.1 + i * 1.65, g);
  }
  // entrada com marquise verde e placa
  at(box(1.9, 1.15, .1, '#27303c', .05, { roughness: .3 }), cx, .58, zf + .02, g); at(box(.05, 1.15, .11, '#dfe9f2'), cx, .58, zf + .03, g);
  at(box(2.6, .12, .9, GREEN, .05), cx, 1.3, zf + .42, g); for (const sx of [-1, 1]) at(box(.07, 1.3, .07, '#4a5261'), cx + sx * 1.2, .65, zf + .8, g);
  at(box(2.4, .07, .5, '#cfc5b0'), cx, .035, zf + .3, g);
  const sg = sign('SEEDS', { w: 3.4, h: .9, bg: GREEN, fg: '#ffffff', font: 'bold 110px Arial, sans-serif' });
  at(sg, cx, H - .62, zf + .08, g); at(box(3.56, 1.02, .1, '#1f6f40', .06), cx, H - .62, zf + .02, g);
  // terraço com canteiros (a semente que brota) e a casinha da escada
  at(box(x1 - x0 - .5, .1, zf - zb - .5, '#cfd6dd', .04), cx, H + .12, cz, g);
  at(box(1.6, .9, 1.4, '#e3dfd4', .08), x1 - 1.6, H + .6, zb + 1.3, g);
  for (const [x, z] of [[43, 43.2], [45.4, 46.6], [48.6, 43.4]]) {
    at(box(1.3, .28, 1.3, '#8a5a36', .06), x, H + .3, z, g); at(box(1.14, .08, 1.14, '#5d4630', .02), x, H + .45, z, g);
    for (const [dx, dz, s] of [[-.3, -.2, 1], [.25, .15, 1.25], [0, .3, .8]]) { const st = at(box(.04, .3 * s, .04, '#3f8a45'), x + dx, H + .48 + .15 * s, z + dz, g); for (const sx of [-1, 1]) { const l = at(box(.2 * s, .03, .11 * s, '#4fb060', .02), x + dx + sx * .1 * s, H + .48 + .3 * s, z + dz, g); l.rotation.z = sx * .5; } }
  }
  const mast = at(box(.05, 1.3, .05, '#dcdcdc'), x0 + .6, H + .8, zf - .5, g), flag = at(box(.55, .34, .02, GREEN), x0 + .9, H + 1.25, zf - .5, g);

  /* ---------- chuva de livros ---------- */
  const card = document.getElementById('card');
  const fall = [];   // { m, x,y,z, vx,vy,vz, rx,rz, keep, home:{x,z}, book, life }
  BOOKS.forEach((bk, i) => { const m = bookMesh(bk.color); m.visible = false; scene.add(m); fall.push({ m, keep: true, book: bk, home: { x: 41.2 + i * 2.1, z: 50.6 + (i % 2) * .5 }, delay: .25 + i * .22, on: false, landed: false, lift: 0 }); });
  const deco = ['#c9483a', '#4b9fd5', '#5cba6a', '#ffd95a', '#a99bff', '#ff7a59', '#6cb9c6'];
  for (let i = 0; i < 22; i++) { const m = bookMesh(deco[i % 7]); m.visible = false; scene.add(m); fall.push({ m, keep: false, home: { x: 39.6 + Math.random() * 14.8, z: 49.3 + Math.random() * 2.4 }, delay: Math.random() * 1.9, on: false, landed: false, life: 3.4 + Math.random() * 2 }); }
  let state = 'idle', st = 0, current = null;
  const door = { x: cx, z: 49.7 };
  const drop = f => { f.on = true; f.landed = false; f.m.visible = true; f.m.scale.setScalar(1); f.x = f.home.x + (Math.random() - .5) * 1.5; f.z = zf - .2; f.y = H + .4 + Math.random() * .8; f.vx = (f.home.x - f.x) / 1.1; f.vz = (f.home.z - f.z) / 1.1; f.vy = 1.5 + Math.random() * 2; f.rx = (Math.random() - .5) * 12; f.rz = (Math.random() - .5) * 12; f.b = 0; };
  const api = {
    get state() { return state; }, books: fall.filter(f => f.keep),
    trigger() { if (state !== 'idle') return; state = 'rain'; st = 0; sfx.pop(); },
    update(dt, t) {
      st += dt; flag.rotation.y = Math.sin(t * 3) * .25;
      if (state === 'idle' && player.enabled && Math.hypot(player.x - door.x, player.z - door.z) < 1.6) api.trigger();
      for (const f of fall) {
        if (state === 'rain' && !f.on && st > f.delay) drop(f);
        if (!f.on) continue;
        if (!f.landed) {
          f.vy -= 14 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.m.rotation.x += f.rx * dt; f.m.rotation.z += f.rz * dt;
          const floor = f.keep ? .32 : .1;
          if (f.y < floor) { f.y = floor; if (f.b < 2 && Math.abs(f.vy) > 2) { f.vy = -f.vy * .38; f.vx *= .4; f.vz *= .4; f.b++; sfx.clop(); } else { f.landed = true; if (f.keep) { f.x = f.home.x; f.z = f.home.z; } } }
          f.m.position.set(f.x, f.y, f.z);
        } else if (f.keep) {
          // os livros de projeto ficam em pé na praça; o mais perto sobe, cresce e gira
          const near = f === current; f.lift += ((near ? 1 : 0) - f.lift) * Math.min(1, dt * 9);
          f.m.position.set(f.x, .32 + f.lift * (1.25 + Math.sin(t * 4) * .05) + Math.sin(t * 2 + f.x) * .02, f.z);
          f.m.rotation.set(0, near ? f.m.rotation.y + dt * 2.2 : Math.sin(t * .8 + f.x) * .3, 0); f.m.scale.setScalar(1 + f.lift * 1.1);
        } else {
          f.m.rotation.x += (Math.PI / 2 - f.m.rotation.x) * Math.min(1, dt * 10); f.m.rotation.z *= 1 - Math.min(1, dt * 10);
          f.life -= dt; if (f.life < .3) f.m.scale.setScalar(Math.max(.001, f.life / .3)); if (f.life <= 0) { f.on = false; f.m.visible = false; }
        }
      }
      if (state === 'rain' && st > 3.2) state = 'open';

      let best = null, bd = 1.05;
      for (const f of fall) if (f.keep && f.landed) { const d = Math.hypot(player.x - f.x, player.z - f.z); if (d < bd) { bd = d; best = f; } }
      if (best !== current) {
        const mine = current && current.keep;
        current = best;
        if (best) {
          card.innerHTML = `<div class="shots">${(SHOTS[best.book.shots] || []).join('')}</div><h2></h2><p></p><div class="tags"></div>`;
          card.querySelector('h2').textContent = best.book.title; card.querySelector('p').textContent = best.book.text;
          for (const tg of best.book.tags) { const s = document.createElement('span'); s.textContent = tg; card.querySelector('.tags').append(s); }
          card.classList.add('on'); sfx.blip(880);
        } else if (mine) card.classList.remove('on');
      }
    },
  };
  api.targets = [{ group: g, to: door }, ...fall.filter(f => f.keep).map(f => ({ group: f.m, to: { x: f.home.x, z: f.home.z + .7 } }))];
  return api;
}
