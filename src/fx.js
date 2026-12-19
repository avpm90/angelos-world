// Luz e efeitos: brilho suave e efeito de maquete (desfoque em cima e embaixo, foco no meio), mais um leve ganho de cor.
// No celular fica desligado, para não pesar: lá o site desenha direto.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const Miniature = {
  uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, focus: { value: .5 }, band: { value: .2 }, amount: { value: 4 }, sat: { value: 1.03 }, vig: { value: .18 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 res; uniform float focus, band, amount, sat, vig; varying vec2 vUv;
    void main() {
      float d = smoothstep(band, .52, abs(vUv.y - focus));          // 0 no foco, 1 nas bordas de cima e de baixo
      vec2 px = d * amount / res;
      vec3 c = texture2D(tDiffuse, vUv).rgb * .2;
      c += texture2D(tDiffuse, vUv + px * vec2( 1.0,  0.0)).rgb * .1; c += texture2D(tDiffuse, vUv + px * vec2(-1.0,  0.0)).rgb * .1;
      c += texture2D(tDiffuse, vUv + px * vec2( 0.0,  1.0)).rgb * .1; c += texture2D(tDiffuse, vUv + px * vec2( 0.0, -1.0)).rgb * .1;
      c += texture2D(tDiffuse, vUv + px * vec2( .7,  .7)).rgb * .1;   c += texture2D(tDiffuse, vUv + px * vec2(-.7,  .7)).rgb * .1;
      c += texture2D(tDiffuse, vUv + px * vec2( .7, -.7)).rgb * .1;   c += texture2D(tDiffuse, vUv + px * vec2(-.7, -.7)).rgb * .1;
      float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, sat);                 // cores um pouco mais vivas
      vec2 q = vUv - .5; c *= 1.0 - vig * dot(q, q) * 2.2;                                   // cantos levemente mais escuros
      gl_FragColor = vec4(c, 1.0);
    }`,
};

// Estilo novo: sombras puxadas para o roxo-azulado e luz quente nas partes claras (como o mundo de teste do motor novo)
const Style = {
  uniforms: { tDiffuse: { value: null }, shadowTint: { value: new THREE.Color('#6a52ff') }, shadowAmt: { value: .42 }, warm: { value: .5 }, sat: { value: 1.12 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec3 shadowTint; uniform float shadowAmt, warm, sat; varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(.299, .587, .114));
      float sh = smoothstep(.62, .12, l);                                   // quanto mais escuro, mais roxo
      c = mix(c, c * shadowTint * 1.9 + shadowTint * .04, sh * shadowAmt);
      c = mix(c, c * vec3(1.07, 1.0, .9), smoothstep(.45, .95, l) * warm); // claros mais quentes
      float l2 = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l2), c, sat);
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export function setupFX({ renderer, scene, camera }) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), .22, .6, .9); composer.addPass(bloom);
  const style = new ShaderPass(Style); composer.addPass(style);
  const mini = new ShaderPass(Miniature); composer.addPass(mini);
  composer.addPass(new OutputPass());
  const fit = () => { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); composer.setSize(innerWidth, innerHeight); mini.uniforms.res.value.set(s.x, s.y); mini.uniforms.amount.value = 4 * renderer.getPixelRatio(); };
  fit(); addEventListener('resize', fit);
  return { render: () => composer.render(), mini, bloom, style };
}
