import { CHUNKS, LEVELS } from '../data/chunks';
import { T, TILE, World } from './physics';

export const ROWS = 14, GROUND = 11;
export interface Spawn { t: string; x: number; y: number; tx: number; ty: number; chunk: number }
export interface LevelData { world: World; spawns: Spawn[]; chunks: { name: string; x0: number; x1: number }[]; width: number }
const lines = (n: string) => { const c = CHUNKS[n]; if (!c) throw new Error('modulo sconosciuto: ' + n); return c.trim().split('\n'); };

export function buildLevel(names: string[], opt: { gravity?: number; ice?: boolean } = {}): LevelData {
  const all = names.map(lines), cols = all.reduce((s, l) => s + l[0].length, 0);
  const w = new World(cols, ROWS); w.gravity = opt.gravity ?? 1; w.ice = !!opt.ice;
  const spawns: Spawn[] = [], chunks: LevelData['chunks'] = []; let ox = 0;
  all.forEach((ls, ci) => {
    const W = ls[0].length; chunks.push({ name: names[ci], x0: ox * TILE, x1: (ox + W) * TILE });
    ls.forEach((row, i) => {
      if (row.length !== W) throw new Error(`${names[ci]}: riga ${i} larga ${row.length}, attesa ${W}`);
      const ty = GROUND - (ls.length - 1) + i;
      for (let x = 0; x < W; x++) {
        const ch = row[x], tx = ox + x, px = tx * TILE, py = ty * TILE;
        if (ch === '.') continue;
        if (ch === '#') w.set(tx, ty, T.Solid); else if (ch === '=') w.set(tx, ty, T.OneWay); else if (ch === 'X') w.set(tx, ty, T.Break);
        else if (ch === '>') w.set(tx, ty, T.BeltR); else if (ch === '<') w.set(tx, ty, T.BeltL);
        else if (ch === '^') w.set(tx, ty - 1, T.Spike);
        else if (ch === '~') { w.set(tx, ty + 1, T.Spike); w.set(tx, ty + 2, T.Solid); }
        else if (ch === 'M') w.addPlat('h', px - TILE, py, TILE * 2.5, tx * 0.7);
        else if (ch === 'W') w.addPlat('v', px - TILE, py, TILE * 2.5, tx * 0.7);
        else if (ch === 'c') w.addPlat('crumble', px, py, TILE);
        else if (ch === 't') w.addPlat('timedA', px, py, TILE); else if (ch === 'u') w.addPlat('timedB', px, py, TILE);
        else {
          if (ch === 'U') w.updrafts.push({ x: px - TILE * 0.9, y: py - TILE * 7.5, w: TILE * 2.8, h: TILE * 11 });
          spawns.push({ t: ch, x: px + TILE / 2, y: py + TILE, tx, ty, chunk: ci });
        }
        if (ty === GROUND && '#><^'.includes(ch)) { if (ch === '^') w.set(tx, ty, T.Solid); w.set(tx, ty + 1, T.Solid); w.set(tx, ty + 2, T.Solid); }
      }
    });
    ox += W;
  });
  balanceFragments(spawns);
  return { world: w, spawns, chunks, width: cols * TILE };
}
/** Ogni livello nasconde esattamente tre frammenti: quelli disegnati, più le scintille più in alto dei tratti scoperti. */
function balanceFragments(sp: Spawn[]) {
  const f = sp.filter((s) => s.t === '*');
  while (f.length > 3) { const k = f.splice(1 + (f.length % 2), 1)[0]; k.t = 'o'; }
  const cand = sp.filter((s) => s.t === 'o').sort((a, b) => a.y - b.y || a.x - b.x);
  while (f.length < 3 && cand.length) { const c = cand.shift()!; if (f.some((k) => Math.abs(k.chunk - c.chunk) < 2)) continue; c.t = '*'; f.push(c); }
}
export const levelFor = (world: number, k: number) => LEVELS[world * 2 + k];
export function arenaLevel(world: number): LevelData {
  const W = 28, w = new World(W, ROWS);
  for (let x = 0; x < W; x++) for (let y = GROUND; y < ROWS; y++) w.set(x, y, T.Solid);
  for (let y = 0; y < GROUND; y++) { w.set(0, y, T.Solid); w.set(W - 1, y, T.Solid); }
  const P: [number, number, number][][] = [
    [[5, 8, 4], [19, 8, 4]], [[4, 8, 3], [12, 7, 4], [21, 8, 3]], [[3, 8, 3], [22, 8, 3]], [[5, 8, 4], [12, 5, 4], [19, 8, 4]],
    [[4, 8, 4], [12, 8, 4], [20, 8, 4]], [[4, 7, 4], [20, 7, 4]], [[6, 8, 3], [12, 6, 4], [19, 8, 3]], [[5, 8, 5], [18, 8, 5]],
    [[4, 8, 3], [21, 8, 3]], [[5, 8, 3], [12, 6, 4], [20, 8, 3]], [[4, 8, 4], [12, 7, 4], [20, 8, 4]], [[4, 8, 4], [12, 6, 4], [20, 8, 4]],
  ];
  for (const [x, y, n] of P[world]) for (let i = 0; i < n; i++) w.set(x + i, y, T.OneWay);
  return { world: w, spawns: [], chunks: [{ name: 'arena', x0: 0, x1: W * TILE }], width: W * TILE };
}
