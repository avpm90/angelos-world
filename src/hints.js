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

export function setupHints({ regionOf, player }) {
  // a dica aparece num cardzinho no canto de baixo, à direita: o Nono e o balão dele
  const btn = document.getElementById('hintBtn');
  const card = document.createElement('div'); card.id = 'nonoTip';
  card.innerHTML = '<div class="tipBubble"></div><img src="./nono-face.svg" alt="Nono">';
  document.body.append(card);
  const text = card.querySelector('.tipBubble');
  const seen = {};
  let timer = null;
  const hide = () => { card.classList.remove('on'); clearTimeout(timer); };
  card.addEventListener('click', hide);
  btn.addEventListener('click', () => {
    btn.blur();
    let r = regionOf(player.x, player.z);
    if (r.startsWith('Casa Batlló')) r = 'Casa Batlló';
    const list = HINTS[r] || HINTS[''];
    const i = seen[r] = ((seen[r] ?? -1) + 1) % list.length;
    text.textContent = list[i]; sfx.pop();
    card.classList.remove('on'); void card.offsetWidth; card.classList.add('on');
    clearTimeout(timer); timer = setTimeout(hide, 7000);
  });
  return { update() {} };
}
