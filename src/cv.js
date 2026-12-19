// CV digital por cima do jogo. Dados: src/data/cv.json (gerado de ../curriculo/estilos.html).
// Estilo Pixel Quest (o do PDF) e botão Matrix: estilo Terminal com zeros e uns caindo, feito em código.
import './cv.css';
import CV from './data/cv.json';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function setupCV({ onOpen, onClose } = {}) {
  const root = document.createElement('div'); root.id = 'cv';
  root.innerHTML = `
    <canvas></canvas>
    <div class="cvbar">
      <button id="cvMatrix" title="Matrix mode">MATRIX</button>
      <a href="./Angelo-Martins-CV.pdf" download>PDF</a>
      <button id="cvClose" title="Back to the world (Esc)">✕ CLOSE</button>
    </div>
    <article class="cvpage">
      <header class="hd">
        <h1 class="nm">${esc(CV.name)}</h1><div class="rl">${esc(CV.role)}</div>
        <div class="ct"><span>${esc(CV.location)}</span>${CV.github ? `<a href="https://${esc(CV.github)}" target="_blank" rel="noopener">${esc(CV.github)}</a>` : ''}${CV.mail ? '<button id="cvMail">Email me</button>' : ''}</div>
      </header>
      <div class="grid">
        <div>
          <section class="sec"><h2>Profile</h2><p>${esc(CV.summary)}</p></section>
          <section class="sec"><h2>Experience</h2>${CV.jobs.map(j => `<div class="job"><div class="jh"><strong class="jt">${esc(j.t)}</strong><span class="jc">${esc(j.c)}</span><span class="jd">${esc(j.d)}</span></div><ul>${j.b.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</section>
          <section class="sec"><h2>Personal projects</h2>${CV.projects.map(p => `<div class="pj"><strong>${esc(p[0])}</strong> · <span>${esc(p[1])}</span></div>`).join('')}</section>
        </div>
        <div>
          <section class="sec"><h2>Skills</h2>${Object.entries(CV.skills).map(([k, v]) => `<div class="sg"><h3>${esc(k)}</h3><div class="tags">${v.map(s => `<span>${esc(s)}</span>`).join('')}</div></div>`).join('')}</section>
          <section class="sec ed"><h2>Education</h2>${CV.education.map(e => `<div><b>${esc(e[0])}</b><br>${esc(e[1])} · ${esc(e[2])}</div>`).join('')}</section>
          <section class="sec lg"><h2>Languages</h2>${CV.langs.map(l => `<div><span><b>${esc(l[0])}</b></span><em>${esc(l[1])}</em><i style="--v:${+l[2]}%"></i></div>`).join('')}</section>
        </div>
      </div>
    </article>`;
  document.body.append(root);

  // e-mail só é montado no clique (não fica em texto aberto na página)
  const mail = root.querySelector('#cvMail');
  if (mail) mail.onclick = () => { const [u, d] = CV.mail.map(s => [...s].reverse().join('')); location.href = `mailto:${u}@${d}`; };

  /* ---------- chuva de zeros e uns ---------- */
  const cv = root.querySelector('canvas'), g = cv.getContext('2d');
  let cols = [], raf = 0, last = 0;
  const SIZE = 16;
  function resize() {
    cv.width = innerWidth; cv.height = innerHeight;
    const n = Math.ceil(cv.width / SIZE);
    cols = Array.from({ length: n }, () => ({ y: Math.random() * -60, v: .35 + Math.random() * .75 }));
    g.fillStyle = '#050806'; g.fillRect(0, 0, cv.width, cv.height);
  }
  function rain(now) {
    raf = requestAnimationFrame(rain);
    if (now - last < 45) return; last = now;
    g.fillStyle = 'rgba(5,8,6,.11)'; g.fillRect(0, 0, cv.width, cv.height);     // rastro que vai apagando
    g.font = `${SIZE}px Consolas, monospace`; g.textAlign = 'center';
    cols.forEach((c, i) => {
      const x = i * SIZE + SIZE / 2, y = Math.floor(c.y) * SIZE;
      g.fillStyle = '#d7ffe4'; g.fillText(Math.random() < .5 ? '0' : '1', x, y);                 // a ponta, mais clara
      g.fillStyle = '#34c66a'; g.fillText(Math.random() < .5 ? '0' : '1', x, y - SIZE);
      c.y += c.v;
      if (y > cv.height + 40 && Math.random() < .06) { c.y = Math.random() * -20; c.v = .35 + Math.random() * .75; }
    });
  }
  const setMatrix = on => {
    root.classList.toggle('matrix', on); root.querySelector('#cvMatrix').classList.toggle('on', on);
    cancelAnimationFrame(raf); if (on) { resize(); raf = requestAnimationFrame(rain); }
  };
  // liga/desliga ao apertar o botão (pointerdown), sem depender do clique completo; a tecla M também troca
  const mb = root.querySelector('#cvMatrix'); let pressed = false;
  mb.addEventListener('pointerdown', e => { if (e.button !== 0) return; pressed = true; e.preventDefault(); e.stopPropagation(); setMatrix(!root.classList.contains('matrix')); });
  mb.addEventListener('click', e => { e.stopPropagation(); if (pressed) { pressed = false; return; } setMatrix(!root.classList.contains('matrix')); });
  addEventListener('resize', () => { if (root.classList.contains('matrix')) resize(); });

  const api = {
    get open() { return root.classList.contains('on'); },
    show() { document.body.classList.add('cvopen'); root.classList.add('on'); root.scrollTop = 0; if (location.hash !== '#cv') history.replaceState(null, '', '#cv'); onOpen && onOpen(); },
    hide() { document.body.classList.remove('cvopen'); root.classList.remove('on'); setMatrix(false); history.replaceState(null, '', location.pathname + location.search); onClose && onClose(); },
    setMatrix,
  };
  root.querySelector('#cvClose').onclick = api.hide;
  addEventListener('keydown', e => { if (e.code === 'Escape' && api.open) api.hide(); else if (e.code === 'KeyM' && api.open) setMatrix(!root.classList.contains('matrix')); });
  return api;
}
