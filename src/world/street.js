// Peças de rua do KayKit City Builder Bits (CC0): postes, bancos, hidrantes, lixeiras, caçambas, semáforos e carros estacionados.
// Os prédios do pacote não são usados (são de cidade grande). Tudo é só enfeite, fora do caminho de quem anda.
import * as THREE from 'three';
import { scatter } from './models.js';
import { box, at } from '../util.js';
import { tile } from './map.js';

const CITY = './models/city/', H = Math.PI / 2;
// só põe peça de rua em chão firme (nada de poste ou semáforo no mar ou na água rasa)
const onLand = ([x, z]) => !['water', 'shallow'].includes(tile(Math.floor(x), Math.floor(z)));
const put = (scene, name, spots, s, solid = 0) => scatter(scene, `${CITY}${name}.gltf`, spots.filter(onLand).map(([x, z, ry = 0, k = 1]) => ({ x, z, ry, s: s * k })), { solid }).catch(() => {});

export function buildStreet(scene) {
  // postes: o braço do modelo aponta para -x; ry = +90° vira para o sul, -90° para o norte
  put(scene, 'streetlight', [
    [42.6, 69.8, H], [50.45, 69.8, H], [60.5, 69.8, H], [63.2, 69.8, H], [44.5, 75.25, -H], [54.5, 75.25, -H],          // Barueri
    [6, 48.9, H], [20.5, 48.9, H], [27.5, 51.7, H], [18, 54.3, -H], [33, 51.7, H],                                       // São Paulo
    [38.6, 48.9, H], [55.6, 48.9, H], [42.4, 56.2, -H], [52, 56.2, -H],                                                  // Seeds
    [96.6, 49.7, H], [102.9, 49.7, H], [109.6, 49.7, H], [98, 55.3, -H], [108, 55.3, -H],                                   // Rio
    [124, 13.9, -H], [136.5, 13.9, -H], [146, 13.9, -H], [158.5, 13.9, -H], [175, 13.9, -H],                                  // Europa
    [27.5, 28.7, H], [50, 28.7, H], [70, 28.7, H],                                                                         // Nordeste
  ], 1.95, .16);
  put(scene, 'bench', [[40.4, 49.35, 0], [52.6, 49.35, 0], [98.5, 50.3, 0], [108, 50.3, 0], [22.6, 49.4, 0], [130, 13.6, Math.PI], [156, 13.6, Math.PI]], 3, .5);
  put(scene, 'firehydrant', [[56.7, 72.7], [17.6, 51.7], [39.4, 51.7], [96.4, 52.7]], 2.2, .2);
  put(scene, 'trash_A', [[16.4, 55.6], [45.3, 76.7], [110.4, 50.3], [39.4, 49.4], [26.4, 49.4]], 2.6, .2);
  put(scene, 'dumpster', [[15.7, 58.4, H], [57.6, 66.2, 0], [50.6, 58.2, H]], 2.3);
  put(scene, 'trafficlight_A', [[57.5, 51.75, H], [60.35, 72.85, -H]], 2.2, .18);
  // carros estacionados em vagas na grama (ninguém passa por ali)
  const pads = new THREE.Group(); scene.add(pads);
  const pad = (x, z, w, d) => { const m = at(box(w, .05, d, '#d9cfbb', .02), x, .026, z, pads); m.castShadow = false; };
  pad(22.6, 46.9, 5.2, 2.8); pad(54.4, 45.4, 2.6, 5.4); pad(7.6, 57.6, 2.6, 2.9); pad(107.2, 48.4, 3, 1.7);
  put(scene, 'car_taxi', [[21.3, 46.9, 0], [107.2, 48.4, H]], 2.35);
  put(scene, 'car_sedan', [[23.9, 46.9, 0], [54.4, 43.9, 0]], 2.35);
  put(scene, 'car_stationwagon', [[54.4, 46.9, Math.PI]], 2.35);
  put(scene, 'car_hatchback', [[7.6, 57.6, 0]], 2.35);
}
