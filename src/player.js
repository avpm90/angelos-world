// Controle do bonequinho: WASD/setas ou clique, com colisão pelo grid do mapa.
import { walkable, groundY, hitObstacle , hitExtra } from './world/map.js';
import { angleLerp, damp } from './util.js';
import { sfx } from './audio/audio.js';

const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const R = .22;
const tilesOk = (x, z) => walkable(x - R, z - R) && walkable(x + R, z - R) && walkable(x - R, z + R) && walkable(x + R, z + R);
// livre = chão andável e sem objeto pesado. Se por acaso já estiver dentro de um objeto (desceu do ônibus ali, por exemplo), deixa sair.
let escaping = false, escapingX = false;
const free = (x, z) => tilesOk(x, z) && (escaping || !hitObstacle(x, z, R)) && (escapingX || !hitExtra(x, z, R));

export class Player {
  constructor(person, x, z) {
    this.person = person; this.obj = person.root; this.x = x; this.z = z; this.y = groundY(x, z);
    this.heading = 0; this.keys = new Set(); this.path = null; this.locked = 0; this.enabled = false; this.moving = 0; this.stepT = 0;
    this.moved = false; this.air = 0; this.spin = 0; this.kx = 0; this.kz = 0; this.hop = 1;
    addEventListener('keydown', e => { if (DIR[e.code] && !this.cvPause) { this.keys.add(e.code); e.preventDefault(); } if (e.code.startsWith('Shift')) this.run = true; });
    addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code.startsWith('Shift')) this.run = false; });
    addEventListener('blur', () => this.keys.clear());
    this.sync();
  }
  lock(t) { this.locked = t; this.path = null; }
  goTo(path) { if (path && path.length) this.path = path; }
  sync() { this.obj.position.set(this.x, this.y + this.air + (this.bike ? .22 : 0), this.z); this.obj.rotation.y = this.heading + this.spin; }
  // tranco: joga o bonequinho para o lado com um pulinho
  knock(vx, vz) { this.kx = vx; this.kz = vz; this.hop = 0; this.lock(.55); }
  // empurrão sem tranco (encostou em algo parado)
  push(dx, dz) { if (free(this.x + dx, this.z)) this.x += dx; if (free(this.x, this.z + dz)) this.z += dz; }

  update(dt) {
    // dentro do ônibus: some e vai junto
    if (this.riding) { this.obj.visible = false; this.path = null; this.moving = 0; this.y = groundY(this.x, this.z); this.sync(); return; }
    this.obj.visible = true;
    // deitado na espreguiçadeira: levanta ao apertar uma tecla de andar ou clicar em algum lugar
    if (this.lying) {
      if (!this.lying.ready) { if (!this.keys.size) this.lying.ready = true; this.path = null; }
      if (this.lying.ready && (this.keys.size || this.path || (this.joy && (this.joy.x || this.joy.z)))) { if (this.lying.pose) this.person.pose = 'none'; this.lying = null; this.obj.rotation.x = 0; }
      else {   // deitado (cama, espreguiçadeira) ou sentado (sofá): lying.tilt, .lift, .heading e .pose são opcionais
        const L = this.lying; this.x = L.x; this.z = L.z; this.heading = L.heading ?? 0; this.moving = 0;
        if (L.pose) this.person.pose = L.pose; this.person.update(dt, 0);
        this.obj.position.set(this.x, this.y + (L.lift ?? .34), this.z); this.obj.rotation.set(L.tilt ?? -1.25, this.heading, 0, 'YXZ'); return; }
    }
    let ix = 0, iz = 0, speed = ((this.run || this.runLock) ? 7 : 4.2) * (this.bike ? 1.5 : 1);
    if (this.locked > 0) this.locked -= dt;
    else if (this.enabled) {
      for (const k of this.keys) { ix += DIR[k][0]; iz += DIR[k][1]; }
      if (!ix && !iz && this.joy && (this.joy.x || this.joy.z)) { ix = this.joy.x; iz = this.joy.z; speed *= Math.max(.45, Math.min(1, Math.hypot(ix, iz) * 1.15)); }   // direcional de toque
      if (ix || iz) this.path = null;
      else if (this.path) {
        const n = this.path[0], dx = n.x - this.x, dz = n.z - this.z, d = Math.hypot(dx, dz);
        if (d < .12) { this.path.shift(); if (!this.path.length) this.path = null; }
        else { ix = dx / d; iz = dz / d; speed = Math.min(speed, d / dt); }
      }
    }
    if (this.hop < 1) {
      this.hop = Math.min(1, this.hop + dt / .5);
      this.push(this.kx * dt, this.kz * dt); this.kx *= Math.exp(-4 * dt); this.kz *= Math.exp(-4 * dt);
      this.air = Math.sin(this.hop * Math.PI) * .45; this.spin = this.hop < 1 ? this.hop * Math.PI * 2 : 0;
    }
    const len = Math.hypot(ix, iz);
    escaping = !!hitObstacle(this.x, this.z, R); escapingX = hitExtra(this.x, this.z, R);
    let going = 0;
    if (len > 0) {
      const sx = ix / len * speed * dt, sz = iz / len * speed * dt, ox = this.x, oz = this.z;
      if (free(this.x + sx, this.z)) this.x += sx;
      if (free(this.x, this.z + sz)) this.z += sz;
      if (Math.hypot(this.x - ox, this.z - oz) > speed * dt * .2) { going = speed / 4.2; this.moved = true; }
      else if (this.path) this.path = null; // travou: desiste do caminho
      this.heading = angleLerp(this.heading, Math.atan2(ix, iz), 1 - Math.exp(-14 * dt));
    }
    this.moving = going;
    if (going && !this.bike) { this.stepT -= dt * going; if (this.stepT <= 0) { this.stepT = .26; sfx.step(); } }
    this.y = damp(this.y, groundY(this.x, this.z), 16, dt);
    this.person.update(dt, going || this.walkAnim || 0); this.walkAnim = 0;
    this.sync();
  }
}
