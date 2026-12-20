import * as THREE from 'three';
import { buildNono } from './sorocaba/nono.js';
import { sfx } from './audio/audio.js';
// Botão de dica: para quem não sabe o que fazer. Cada clique mostra a próxima dica do lugar onde o bonequinho está.
const HINTS = {
  'Barueri · hometown': [
    'Walk up to the family in front of the house: they love a group hug.',
    'Click the WoodPecker lumberyard and see who comes out.',
    'The bus stop goes to Rio de Janeiro. Stand on it and wait.',
    'The black car in front of the house drives to Sorocaba.',
  ],
  'São Paulo': [
    'Someone is waiting for you near the airport. Go say hi!',
    'At the airport gate you can fly to the Northeast or to Europe.',
    'Walk past Pizza Tomate, Angelo ran it for ten years.',
  ],
  Seeds: [
    'Walk to the Seeds HQ door, or click the building.',
    'The Storage Unit keeps the personal projects: one box for each.',
  ],
  'Rio de Janeiro': [
    'Click yourself on the sand.',
    'Visit the Christ statue on the hill.',
    'The bus takes you back to Barueri.',
  ],
  'Northeast · Brazil': [
    'Click the crab in Aracaju and the chicken in Porto de Galinhas.',
    'Step into the shallow water, or lie down on a beach chair.',
    'Too much sun? Angelo turns a little red here.',
  ],
  Europe: [
    'Click a landmark to take a photo.',
    'Casa Batlló, in Barcelona, can be visited inside.',
    'London is the rainy one. Visit Big Ben and the palace guards.',
  ],
  'Casa Batlló': [
    'Use the stairs in the lobby or the lift to change floors.',
    'The rooftop has the dragon back and the chimneys.',
    'The door in the lobby takes you back to the street.',
  ],
  'Home · Sorocaba': [
    'Sit on the sofa to pick a game. Some can really be played!',
    'Lie down on the bed for a rest.',
    'Click me! I live here. luv u',
  ],
  Sorocaba: [
    'Go into the building to visit the apartment.',
    'The black car drives back to Barueri.',
  ],
  '': [
    'Open the MAP to see the story of each place.',
    'Click anywhere to walk, or use WASD / arrows.',
  ],
};

export function setupHints({ ui, player, regionOf, scene, homeNono }) {
  // quem dá a dica é o Nono: ele aparece do lado do bonequinho (em casa, é o próprio Nono que fala)
  const btn = document.getElementById('hintBtn');
  const seen = {};
  const nono = buildNono(); nono.g.visible = false; nono.g.scale.setScalar(.001); scene.add(nono.g);
  const head = new THREE.Vector3();
  let bubble = null, life = 0, k = 0;
  btn.addEventListener('click', () => {
    btn.blur();
    let r = regionOf(player.x, player.z);
    if (r.startsWith('Casa Batlló')) r = 'Casa Batlló';
    const list = HINTS[r] || HINTS[''];
    const i = seen[r] = ((seen[r] ?? -1) + 1) % list.length;
    if (bubble && ui.items.includes(bubble)) ui.remove(bubble);
    const atHome = r === 'Home · Sorocaba' && homeNono;
    if (!atHome) { if (!nono.g.visible) sfx.pop(); nono.g.visible = true; life = 6; }
    bubble = ui.bubble(list[i], atHome ? homeNono.headPos : () => head.set(nono.g.position.x, nono.g.position.y + .7, nono.g.position.z), { hold: 4, speed: 40 });
    bubble.el.classList.add('hint');
  });
  return {
    update(dt, t) {
      if (!nono.g.visible) return;
      life -= dt; k += ((life > 0 ? 1 : 0) - k) * Math.min(1, dt * 10);
      if (life <= 0 && k < .02) { nono.g.visible = false; return; }
      // fica do lado esquerdo do bonequinho, olhando para a câmera, pulando de leve
      const h = player.heading, x = player.x + Math.cos(h) * .75, z = player.z - Math.sin(h) * .75 + .25;
      nono.g.position.set(x, player.y + .02 + Math.abs(Math.sin(t * 5)) * .04, z);
      nono.g.rotation.y = 0; nono.g.scale.setScalar(Math.max(.001, k));
      nono.ears.forEach((e, n) => { e.rotation.x = Math.sin(t * 6 + n) * .12; });
    },
  };
}
