// Dados do mapa (gerados por scripts/build-map.mjs) + regras de onde dá para andar.
import data from '../data/map.json';

const T = { g: 'grass', r: 'road', s: 'side', a: 'sand', w: 'water', o: 'shallow', h: 'hill', t: 'trees', u: 'runway' };
export const W = data.w, H = data.h;
export const grid = data.grid.map(row => Array.from(row, c => T[c] || 'water'));
export const places = data.places;

const WALK = new Set(['road', 'side', 'sand', 'shallow']);
const TOP = { grass: 0, trees: 0, road: 0, runway: 0, side: 0.07, sand: -0.03, shallow: -0.3, hill: 0, water: -0.4 };

const solid = new Uint8Array(W * H);
for (const p of places) if (p.kind === 'building')
  for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++)
    if (x >= 0 && y >= 0 && x < W && y < H) solid[y * W + x] = 1;

export const blockTile = (tx, ty) => { solid[ty * W + tx] = 1; };
// Objetos "pesados" (postes, bancos, pilhas de madeira, mesas...): círculos que o bonequinho não atravessa.
const obstacles = [], obTile = new Uint8Array(W * H);
export function addObstacle(x, z, r) {
  obstacles.push({ x, z, r });
  for (let ty = Math.floor(z - r - 1); ty <= Math.floor(z + r + 1); ty++) for (let tx = Math.floor(x - r - 1); tx <= Math.floor(x + r + 1); tx++)
    if (tx >= 0 && ty >= 0 && tx < W && ty < H && Math.hypot(tx + .5 - x, ty + .5 - z) < r + .22) obTile[ty * W + tx] = 1;
}
// bloqueios extras com forma livre (paredes e móveis do apartamento): funções (x, z, r) => true se bate
const extra = [];
export const addBlocker = fn => extra.push(fn);
export const hitExtra = (x, z, r) => extra.some(f => f(x, z, r));
export function hitObstacle(x, z, pr = .2) { for (const o of obstacles) { const dx = x - o.x, dz = z - o.z, rr = o.r + pr; if (dx * dx + dz * dz < rr * rr) return o; } return null; }
export const tile = (tx, ty) => (tx < 0 || ty < 0 || tx >= W || ty >= H) ? 'water' : grid[ty][tx];
export const isBuilding = (tx, ty) => tx >= 0 && ty >= 0 && tx < W && ty < H && solid[ty * W + tx] === 1;
export const walkTile = (tx, ty) => tx >= 0 && ty >= 0 && tx < W && ty < H && WALK.has(grid[ty][tx]) && !solid[ty * W + tx];
export const walkable = (x, z) => walkTile(Math.floor(x), Math.floor(z));
// para traçar caminho: ladrilho andável e sem objeto pesado em cima
export const pathTile = (tx, ty) => walkTile(tx, ty) && !obTile[ty * W + tx];
export const topOf = t => TOP[t] ?? 0;
export const groundY = (x, z) => topOf(tile(Math.floor(x), Math.floor(z)));
export const place = name => places.find(p => p.name === name);

export function nearestWalkable(x, z, maxR = 5) {
  const cx = Math.floor(x), cy = Math.floor(z);
  let best = null, bd = Infinity;
  for (let dy = -maxR; dy <= maxR; dy++) for (let dx = -maxR; dx <= maxR; dx++) {
    const tx = cx + dx, ty = cy + dy;
    if (!pathTile(tx, ty)) continue;
    const d = (tx + .5 - x) ** 2 + (ty + .5 - z) ** 2;
    if (d < bd) { bd = d; best = { tx, ty }; }
  }
  return best;
}

// A* em 8 direções, sem cortar quina. Devolve centros de tile em coordenadas do mundo.
export function findPath(sx, sz, tx, tz) {
  const s = { x: Math.floor(sx), y: Math.floor(sz) }, g = { x: Math.floor(tx), y: Math.floor(tz) };
  if (!walkTile(g.x, g.y) || !walkTile(s.x, s.y)) return null;
  const id = (x, y) => y * W + x;
  const cost = new Float32Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1);
  const heap = [];
  const push = (n, f) => { heap.push([f, n]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
  const hf = (x, y) => { const dx = Math.abs(x - g.x), dy = Math.abs(y - g.y); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  cost[id(s.x, s.y)] = 0; push(id(s.x, s.y), hf(s.x, s.y));
  const goal = id(g.x, g.y);
  let found = false, guard = 0;
  while (heap.length && guard++ < 60000) {
    const n = pop();
    if (n === goal) { found = true; break; }
    const x = n % W, y = (n - x) / W;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!pathTile(nx, ny) && (ny * W + nx) !== goal) continue;
      if (dx && dy && (!pathTile(x + dx, y) || !pathTile(x, y + dy))) continue;
      const c = cost[n] + (dx && dy ? 1.414 : 1), m = id(nx, ny);
      if (c < cost[m]) { cost[m] = c; from[m] = n; push(m, c + hf(nx, ny)); }
    }
  }
  if (!found) return null;
  const path = [];
  for (let n = goal; n !== -1 && n !== id(s.x, s.y); n = from[n]) { const x = n % W; path.push({ x: x + .5, z: (n - x) / W + .5 }); }
  path.reverse();
  if (path.length) path[path.length - 1] = { x: tx, z: tz };
  return path;
}
