// Ciclo de dia e noite: o dia dura uns 5 minutos, tem pôr do sol, uma noite azulada com os postes acesos e o amanhecer.
import * as THREE from 'three';

const CYCLE = 480;                       // segundos para um dia inteiro
const NIGHT_SKY = new THREE.Color('#1c2547'), DUSK_SKY = new THREE.Color('#f2a874');
const SUN_DAY = new THREE.Color('#ffd6bd'), SUN_DUSK = new THREE.Color('#ff9a5c'), MOON = new THREE.Color('#9fb4ff');
const HEMI_DAY = new THREE.Color('#dce8ff'), HEMI_NIGHT = new THREE.Color('#5d6db0');
const H = Math.PI / 2;
// postes (os mesmos de world/street.js): [x, z, direção do braço]
const LAMPS = [
  [42.6, 69.8, H], [50.45, 69.8, H], [60.5, 69.8, H], [63.2, 69.8, H], [44.5, 75.25, -H], [54.5, 75.25, -H],
  [6, 48.9, H], [20.5, 48.9, H], [27.5, 51.7, H], [18, 54.3, -H], [33, 51.7, H],
  [38.6, 48.9, H], [55.6, 48.9, H], [42.4, 56.2, -H], [52, 56.2, -H],
  [96.6, 49.7, H], [102.9, 49.7, H], [109.6, 49.7, H], [98, 55.3, -H], [108, 55.3, -H],
  [124, 13.9, -H], [136.5, 13.9, -H], [146, 13.9, -H], [158.5, 13.9, -H], [175, 13.9, -H],
];

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,236,170,1)'); r.addColorStop(.35, 'rgba(255,214,120,.55)'); r.addColorStop(1, 'rgba(255,200,100,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function setupDayNight(scene, { arm = .62, height = 2.02 } = {}) {
  const tex = glowTexture();
  const bulbMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const poolMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const lamps = new THREE.Group(); scene.add(lamps);
  for (const [x, z, ry] of LAMPS) {
    const hx = x - Math.cos(ry) * arm, hz = z + Math.sin(ry) * arm;
    const s = new THREE.Sprite(bulbMat); s.scale.setScalar(.9); s.position.set(hx, height, hz); lamps.add(s);
    const p = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), poolMat); p.rotation.x = -Math.PI / 2; p.position.set(hx, .09, hz); lamps.add(p);
  }
  // começa à tarde, com o dia ainda longo pela frente
  let time = CYCLE * .12;
  const out = { night: 0, dusk: 0, sky: new THREE.Color(), sunColor: new THREE.Color(), hemiColor: new THREE.Color() };
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  out.update = (dt, daySky) => {
    time = (time + dt) % CYCLE;
    const p = time / CYCLE;
    // 0 .. .58 dia; .58 .. .7 pôr do sol; .7 .. .92 noite; .92 .. 1 amanhecer
    const night = p < .8 ? smooth(.62, .72, p) : 1 - smooth(.92, 1, p);
    const dusk = Math.max(0, 1 - Math.abs(p - .64) / .06) + Math.max(0, 1 - Math.abs(p - .95) / .04) * .7;
    out.night = night; out.dusk = Math.min(1, dusk);
    out.sky.copy(daySky).lerp(DUSK_SKY, out.dusk * .55).lerp(NIGHT_SKY, night);
    out.sunColor.copy(SUN_DAY).lerp(SUN_DUSK, out.dusk).lerp(MOON, night);
    out.hemiColor.copy(HEMI_DAY).lerp(HEMI_NIGHT, night);
    bulbMat.opacity = night; poolMat.opacity = night * .42;
    lamps.visible = night > .01;
  };
  out.set = (p) => { time = CYCLE * p; };   // para testar: 0 = manhã, .66 = pôr do sol, .8 = noite
  return out;
}
