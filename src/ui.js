// Etiquetas e balões de fala em HTML, presos a pontos do mundo 3D.
import * as THREE from 'three';

const v = new THREE.Vector3();
export class UI {
  constructor(camera) { this.camera = camera; this.layer = document.getElementById('layer'); this.items = []; this.enabled = false; }

  label(text, pos, { range = 11 } = {}) {
    const el = document.createElement('div'); el.className = 'label'; el.textContent = text; this.layer.append(el);
    const it = { el, pos: () => pos, range, kind: 'label' }; this.items.push(it); return it;
  }

  /** getPos: função que devolve um Vector3. opts.onChar: chamado a cada letra (som de fala). */
  bubble(text, getPos, { hold = 2.6, speed = 28, onChar, lift = 0 } = {}) {
    const el = document.createElement('div'); el.className = 'bubble'; this.layer.append(el);
    const it = { el, pos: getPos, kind: 'bubble', text, shown: 0, speed, hold, onChar, life: 0, lift };
    it.a = document.createElement('span'); it.b = document.createElement('span'); it.b.style.visibility = 'hidden'; el.append(it.a, it.b);
    it.a.textContent = speed ? '' : text; it.b.textContent = speed ? text : ''; if (!speed) it.shown = text.length;
    this.items.push(it); return it;
  }
  remove(it) { it.el.remove(); this.items = this.items.filter(i => i !== it); }

  update(dt, focus) {
    const w = innerWidth, h = innerHeight;
    for (const it of [...this.items]) {
      if (it.kind === 'bubble') {
        if (it.shown < it.text.length) {
          const before = Math.floor(it.shown); it.shown = Math.min(it.text.length, it.shown + dt * it.speed);
          if (Math.floor(it.shown) !== before) { it.a.textContent = it.text.slice(0, Math.floor(it.shown)); it.b.textContent = it.text.slice(Math.floor(it.shown)); if (it.onChar && it.text[Math.floor(it.shown) - 1] !== ' ') it.onChar(); }
        } else { it.life += dt; if (it.life > it.hold) { this.remove(it); continue; } }
      }
      const p = it.pos(); v.copy(p).project(this.camera);
      let show = this.enabled && v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2;
      if (it.kind === 'label' && focus) show = show && Math.hypot(p.x - focus.x, p.z - focus.z) < it.range;
      it.el.style.opacity = show ? 1 : 0;
      const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
      it.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, ${it.kind === 'bubble' ? `calc(-100% - ${12 + it.lift}px)` : '-100%'})`;
    }
  }
}
