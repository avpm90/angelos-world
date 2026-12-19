// Modelos prontos (KayKit, CC0) carregados de public/models. Tudo vira InstancedMesh: uma chamada de desenho por tipo de peça.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader(), cache = new Map();
// devolve as partes do modelo já com a posição de cada nó embutida na geometria
function parts(url) {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url).then(g => {
    const out = []; g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => { if (o.isMesh) { const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); out.push({ geo, mat: o.material }); } });
    return out;
  }));
  return cache.get(url);
}

/** Espalha um modelo em vários lugares. spots: [{ x, y?, z, ry?, s? }]. Devolve uma promessa com os meshes criados. */
export async function scatter(scene, url, spots, { shadow = true, tint = null } = {}) {
  if (!spots.length) return [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), e = new THREE.Euler();
  const made = [];
  for (const { geo, mat } of await parts(url)) {
    let m = mat; if (tint) { m = mat.clone(); m.color.set(tint); }          // tint: acalma as cores do pacote para combinar com o resto
    const im = new THREE.InstancedMesh(geo, m, spots.length);
    spots.forEach((o, i) => { const k = o.s ?? 1; m4.compose(p.set(o.x, o.y ?? 0, o.z), q.setFromEuler(e.set(0, o.ry ?? 0, 0)), sc.set(k, k, k)); im.setMatrixAt(i, m4); });
    im.castShadow = shadow; im.receiveShadow = true; im.computeBoundingSphere();
    scene.add(im); made.push(im);
  }
  return made;
}
