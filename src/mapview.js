// Botão MAP: o mundo inteiro visto de cima (foto tirada do próprio modelinho na hora) com marcadores,
// e do lado a história do Angelo, um texto por lugar.
import * as THREE from 'three';
import { W as MW, H as MH } from './world/map.js';

const STORY = [
  { n: 1, at: [48.4, 70.5], place: 'Home · Barueri', title: 'Where it all began',
    text: 'A loving and supportive family that was always there to guide and cherish, through all the struggles, and all the victories together, love you guys.' },
  { n: 2, at: [12, 58], place: 'Pizza Tomate · São Paulo', title: 'Owner / Manager · 2009–2019',
    text: 'Ten years running my own pizzeria. A big part of who I became as an adult: responsibility, resilience and taking care of a team and its customers.' },
  { n: 3, at: [35.9, 73.5], place: 'Oxford Institute · Barueri', title: 'English Teacher · 2012–2015',
    text: 'My first steps into education. Preparing classes and watching students grow, I discovered how much I love teaching.' },
  { n: 4, at: [114.5, 47], place: 'Rio de Janeiro', title: 'Tour Guide / Translator · 2012',
    text: 'Guiding travelers from all over the world showed me how much every culture has to teach, and how important communicating really is.' },
  { n: 5, at: [20, 52.5], place: 'São Paulo', title: 'Paid Traffic Ads Manager · 2021–2025',
    text: 'After the hard lessons of my own business, a new dream: helping other people make their businesses grow.' },
  { n: 6, at: [46.5, 45], place: 'Seeds Educação', title: 'COO · 2025–today',
    text: 'The place I belong. I love what I do, and I love being part of a project that can improve so many lives.' },
  { n: 7, at: [30, 20], place: 'Northeast · Brazil', title: 'Beaches',
    text: 'The beaches of the Brazilian Northeast: Aracaju, my favorite city in the world, and Porto de Galinhas, where I go back every year. Sun, warm sea and my favorite way to recharge.' },
  { n: 8, at: [148, 9], place: 'Europe', title: 'Traveling',
    text: 'Traveling is one of my favorite hobbies, still so many places to see, hope to have the opportunity to know more places.' },
];

export function setupMap({ renderer, scene, canvas, onOpen, onClose }) {
  const root = document.createElement('div'); root.id = 'map';
  root.innerHTML = `
    <div class="mapbox">
      <div class="mapimg"><img alt="Map of Angelo's World"><div class="pins"></div></div>
      <aside class="story">
        <div class="sh"><span>ANGELO'S STORY</span><button id="mapClose" title="Back to the world (Esc)">✕ CLOSE</button></div>
        <ol>${STORY.map(s => `<li data-n="${s.n}"><b class="num">${s.n}</b><div><em>${s.place}</em><strong>${s.title}</strong><p>${s.text}</p></div></li>`).join('')}</ol>
      </aside>
    </div>`;
  document.body.append(root);
  const img = root.querySelector('img'), pins = root.querySelector('.pins'), list = root.querySelector('ol');

  // câmera de cima, mostrando o mapa inteiro, norte para cima
  const W = MW, H = MH, cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 300);
  cam.position.set(W / 2, 120, H / 2); cam.up.set(0, 0, -1); cam.lookAt(W / 2, 0, H / 2);

  const K = (W + 2) / (H + 2); img.parentElement.style.aspectRatio = `${W + 2} / ${H + 2}`; const out = document.createElement('canvas'); out.width = 1600; out.height = Math.round(1600 / K);
  function snap() {
    // usa o próprio canvas do jogo: desenha só num retângulo com o formato do mapa e copia a imagem na hora
    const cw = canvas.clientWidth, ch = canvas.clientHeight, pr = renderer.getPixelRatio();
    let h = ch, w = h * K; if (w > cw) { w = cw; h = w / K; }
    const x = (cw - w) / 2, y = (ch - h) / 2;
    cam.left = -(W + 2) / 2; cam.right = (W + 2) / 2; cam.top = (H + 2) / 2; cam.bottom = -(H + 2) / 2; cam.updateProjectionMatrix();
    const fog = scene.fog; scene.fog = null;
    const hidden = [], p = new THREE.Vector3(); scene.traverse(o => { if (o.visible && o.isMesh && o.getWorldPosition(p).y > 10) { o.visible = false; hidden.push(o); } });   // nuvens
    renderer.setViewport(x, y, w, h); renderer.render(scene, cam); renderer.setViewport(0, 0, cw, ch);
    out.getContext('2d').drawImage(canvas, x * pr, y * pr, w * pr, h * pr, 0, 0, out.width, out.height);
    img.src = out.toDataURL('image/jpeg', .9);
    hidden.forEach(o => { o.visible = true; }); scene.fog = fog;
    const v = new THREE.Vector3();
    pins.innerHTML = STORY.map(s => { v.set(s.at[0], 0, s.at[1]).project(cam); return `<button class="pin" data-n="${s.n}" style="left:${(v.x + 1) / 2 * 100}%;top:${(1 - v.y) / 2 * 100}%">${s.n}</button>`; }).join('');
  }

  const pick = n => {
    root.querySelectorAll('[data-n]').forEach(el => el.classList.toggle('on', el.dataset.n === String(n)));
    const li = list.querySelector(`li[data-n="${n}"]`); if (li) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  root.addEventListener('click', e => { const el = e.target.closest('[data-n]'); if (el) pick(el.dataset.n); });

  const api = {
    get open() { return root.classList.contains('on'); },
    show() { snap(); document.body.classList.add('cvopen'); root.classList.add('on'); pick(1); onOpen && onOpen(); },
    hide() { document.body.classList.remove('cvopen'); root.classList.remove('on'); onClose && onClose(); },
  };
  root.querySelector('#mapClose').onclick = api.hide;
  root.addEventListener('click', e => { if (e.target === root) api.hide(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && api.open) api.hide(); });
  return api;
}
