// Estilos visuais alternativos, só para comparar (mockups ao vivo): abra o site com ?style=facet, ?style=toon ou ?style=pixel.
// Sem parâmetro, vale o estilo oficial (arredondado, sombreamento suave).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';

export function applyStyle(name, { renderer, scene, camera, canvas }) {
  const plain = () => renderer.render(scene, camera);
  if (!name) return plain;
  const each = fn => scene.traverse(o => { if (o.isMesh && o.material && !o.material.isMeshBasicMaterial) fn(o); });

  if (name === 'facet') {            // low-poly facetado: cada face com sua cor de luz
    each(o => { o.material.flatShading = true; o.material.needsUpdate = true; });
    return plain;
  }
  if (name === 'pixel') {            // 3D retrô: renderiza pequenininho e amplia sem suavizar
    each(o => { o.material.flatShading = true; o.material.needsUpdate = true; });
    renderer.setPixelRatio(.22); renderer.setSize(innerWidth, innerHeight, false); canvas.style.imageRendering = 'pixelated';
    addEventListener('resize', () => renderer.setPixelRatio(.22));
    return plain;
  }
  if (name === 'toon') {             // desenho animado: luz em degraus e contorno preto
    const ramp = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
    each(o => {
      const m = o.material;
      o.material = new THREE.MeshToonMaterial({ color: m.color, map: m.map || null, gradientMap: ramp, transparent: m.transparent, opacity: m.opacity, side: m.side, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, visible: m.visible });
    });
    const fx = new OutlineEffect(renderer, { defaultThickness: .0035, defaultColor: [.1, .12, .18] });
    return () => fx.render(scene, camera);
  }
  return plain;
}
