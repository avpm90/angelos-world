// Gera src/data/map.json a partir da fonte da verdade do mapa.
// 1) Se existir um .json exportado do editor na pasta do projeto (ao lado de mapa/), ele vale.
// 2) Senão, usa a função defaultMap() de mapa/index.html.
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const out = join(here, '..', 'src', 'data', 'map.json');
const CODES = { grass: 'g', road: 'r', side: 's', sand: 'a', water: 'w', shallow: 'o', hill: 'h', trees: 't', runway: 'u' };

function fromExport() {
  for (const dir of [root, join(root, 'mapa')]) {
    let files = [];
    try { files = readdirSync(dir).filter(f => f.toLowerCase().endsWith('.json')); } catch { continue; }
    for (const f of files) {
      try {
        const s = JSON.parse(readFileSync(join(dir, f), 'utf8'));
        if (Array.isArray(s.grid) && Array.isArray(s.places)) return { state: s, source: f };
      } catch { /* não é um mapa */ }
    }
  }
  return null;
}

function fromEditor() {
  const html = readFileSync(join(root, 'mapa', 'index.html'), 'utf8');
  const dims = html.match(/const W = (\d+), H = (\d+)/);
  const a = html.indexOf('function defaultMap()');
  const b = html.indexOf('let nextId', a);
  const pFn = html.match(/function P\(.*\{.*\}/)[0];
  const src = `const W=${dims[1]}, H=${dims[2]}; let nextId=1; ${pFn}\n${html.slice(a, b)}\nreturn defaultMap();`;
  return { state: new Function(src)(), source: 'mapa/index.html (defaultMap)' };
}

if (!existsSync(join(root, 'mapa', 'index.html')) && existsSync(out)) { console.log('map: skip: source folder not found, keeping committed map.json'); process.exit(0); }
const { state, source } = fromExport() || fromEditor();
const data = {
  source,
  w: state.grid[0].length,
  h: state.grid.length,
  grid: state.grid.map(row => row.map(t => CODES[t] || 'w').join('')),
  places: state.places,
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(data));
console.log(`map: ${data.w}x${data.h}, ${data.places.length} places, from ${source}`);
