import { describe, expect, it } from 'vitest';
import { CHUNKS, LEVELS, PUZZLES } from '../src/data/chunks';
import { buildLevel } from '../src/sim/level';
import { HERO, T, TILE, World, makeBody, makeMove, stepHero, type Body, type MoveState } from '../src/sim/physics';

/**
 * Ricerca sullo spazio degli stati con la fisica reale del gioco: nessun potere, nessun gancio, nessuna molla o portale
 * che non sia modellato. Se trova una strada, il modulo è completabile con i soli comandi di base.
 */
interface Node { b: Body; m: MoveState; t: number; plats: any[]; cost: number }
const DT = 1 / 60;
const ACTS: { x: number; jump: boolean; hold: number; dodge?: number; n: number }[] = [
  { x: 1, jump: false, hold: 0, n: 12 }, { x: 1, jump: true, hold: 30, n: 20 }, { x: 1, jump: true, hold: 8, n: 16 }, { x: 0, jump: false, hold: 0, n: 14 },
  { x: 0, jump: true, hold: 30, n: 20 }, { x: -1, jump: false, hold: 0, n: 12 }, { x: 1, jump: false, hold: 0, dodge: 1, n: 16 }, { x: -1, jump: true, hold: 30, n: 20 },
];
function traverse(name: string, opt: { gravity?: number; ice?: boolean }, to?: { x: number; y: number; r: number }) {
  const lv = buildLevel(['start', name, 'end'], opt), w: World = lv.world, goal = lv.chunks[2].x0 + 60;
  const springs = lv.spawns.filter((s) => s.t === 'S'), Q = lv.spawns.find((s) => s.t === 'Q'), R = lv.spawns.find((s) => s.t === 'R');
  const load = (n: Node) => { w.time = n.t; w.plats.forEach((p, i) => Object.assign(p, n.plats[i])); };
  const root: Node = { b: makeBody(lv.chunks[1].x0 - 60, 11 * TILE, HERO.w, HERO.h), m: makeMove(), t: 0, plats: w.plats.map((p) => ({ ...p })), cost: 0 };
  const open: Node[] = [root], seen = new Set<string>(); let it = 0, far = 0;
  while (open.length && it++ < 60000) {
    let bi = 0, bs = Infinity; // coda con priorità semplice sugli ultimi candidati
    for (let i = Math.max(0, open.length - 400); i < open.length; i++) { const s = open[i].cost * 60 - (to ? -Math.hypot(open[i].b.x - to.x, open[i].b.y - 40 - to.y) : open[i].b.x); if (s < bs) { bs = s; bi = i; } }
    const n = open.splice(bi, 1)[0];
    for (const a of ACTS) {
      load(n); const b = { ...n.b, plat: n.b.plat ? w.plats[(n.b.plat as any).__i] ?? null : null }, m = { ...n.m }; let dead = false;
      for (let f = 0; f < a.n; f++) {
        w.step(DT);
        stepHero(w, b, m, { x: a.x, jump: a.jump && f === 0, jumpHeld: a.jump && f < a.hold, dodge: !!a.dodge && f === 0, down: false }, DT);
        for (const s of springs) if (b.vy >= 0 && Math.abs(b.x - s.x) < 34 && b.y > s.y - 26 && b.y <= s.y + 2) { b.vy = -1240; b.grounded = false; m.jumps = 0; }
        if (Q && R && Math.abs(b.x - Q.x) < 26 && Math.abs(b.y - Q.y) < 60) { b.x = R.x + 34; b.y = R.y - 4; b.vy = 0; }
        if (b.y > 14 * TILE + 60 || w.spikeHit(b)) { dead = true; break; }
        if (to && Math.hypot(b.x - to.x, b.y - 40 - to.y) < to.r) return { ok: true, it, far: b.x };
        if (!to && b.x >= goal) return { ok: true, it, far: goal };
      }
      if (dead) continue;
      far = Math.max(far, b.x);
      const key = `${Math.round(b.x / 14)}|${Math.round(b.y / 14)}|${Math.round(b.vy / 160)}|${m.jumps}|${b.grounded ? 1 : 0}|${m.airDodge ? 1 : 0}|${Math.round((w.time % 12) * 2)}`;
      if (seen.has(key)) continue; seen.add(key);
      const plats = w.plats.map((p) => ({ ...p })); if (b.plat) { const i = w.plats.indexOf(b.plat); b.plat = { ...b.plat, __i: i } as any; }
      open.push({ b, m, t: w.time, plats, cost: n.cost + a.n * DT });
    }
  }
  return { ok: false, it, far };
}
const used = [...new Set(LEVELS.flat())];
describe('comandi', () => {
  it('giù + salto fa scendere dalla passerella anche stando sul bordo', () => {
    const lv = buildLevel(['start', 'imboscata', 'end'], {}), w: World = lv.world; let ty = 0, tx = 0; for (let y = 0; y < 11 && !ty; y++) for (let x = 1; x < w.cols; x++) if (w.at(x, y) === T.OneWay) { ty = y; tx = x; break; }
    for (const off of [-8, 24]) { const b = makeBody(tx * TILE + off, ty * TILE - 1, HERO.w, HERO.h), m = makeMove(), go = (down: boolean, n: number) => { for (let i = 0; i < n; i++) stepHero(w, b, m, { x: 0, jump: down && i === 0, jumpHeld: false, dodge: false, down }, DT); }; go(false, 10); expect(b.grounded).toBe(true); expect(Math.round(b.y)).toBe(ty * TILE); go(true, 4); go(false, 90); expect(b.y).toBeGreaterThan(ty * TILE + 40); }
  });
});
describe('enigmi', () => {
  it('ogni livello ne ha almeno uno e non ripete mai un tratto', () => { for (const [i, l] of LEVELS.entries()) { expect(l.filter((n) => PUZZLES[n]).length, 'livello ' + i).toBeGreaterThan(0); const r = l.filter((n) => n !== 'santuario'); expect(new Set(r).size, 'livello ' + i).toBe(r.length); } });
  for (const [n, kind] of Object.entries(PUZZLES)) it(`"${n}": un cancello, e ogni oggetto è raggiungibile`, () => {
    const sp = buildLevel(['start', n, 'end']).spawns.filter((s) => s.chunk === 1), V = sp.filter((s) => s.t === 'V'); expect(sp.filter((s) => s.t === 'N').length).toBe(1); if (kind !== 'fiamma') expect(V.length).toBeGreaterThan(0); expect(sp.filter((s) => s.t === 'Z').length).toBe(['specchi', 'fiamma', 'stelle'].includes(kind) ? 1 : 0); expect(sp.filter((s) => s.t === 'H').length).toBe(['specchi', 'fiamma', 'sfera'].includes(kind) ? 1 : 0);
    const flat = ['specchi', 'sigilli', 'stelle', 'bersaglio'].includes(kind); for (const v of V) { const y = flat ? v.y - 24 : v.y - 44; expect(traverse(n, {}, { x: v.x, y, r: kind === 'bersaglio' ? 130 : 84 }).ok, `${n} ${v.tx},${v.ty}`).toBe(true); }
  }, 60000);
});
describe('livelli', () => {
  it('24 livelli, tutti composti da moduli esistenti e ben formati', () => {
    expect(LEVELS.length).toBe(24);
    for (const l of LEVELS) expect(() => buildLevel(l)).not.toThrow();
    for (const n of Object.keys(CHUNKS)) expect(used, n).toContain(n);
  });
  it('ogni livello ha un varco finale, santuari e tre frammenti', () => {
    for (const l of LEVELS) { const s = buildLevel(l).spawns, n = (t: string) => s.filter((k) => k.t === t).length; expect(n('E')).toBe(1); expect(n('K')).toBeGreaterThan(0); expect(n('*')).toBe(3); }
  });
  for (const n of used.filter((k) => k !== 'start' && k !== 'end')) it(`"${n}" è completabile con i comandi di base`, () => {
    const r = traverse(n, {}); expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  }, 60000);
  for (const n of [...new Set([...LEVELS[12], ...LEVELS[13]])].filter((k) => k !== 'start' && k !== 'end')) it(`"${n}" regge la gravità ridotta`, () => { expect(traverse(n, { gravity: 0.52 }).ok).toBe(true); }, 60000);
  for (const n of [...new Set([...LEVELS[16], ...LEVELS[17]])].filter((k) => k !== 'start' && k !== 'end')) it(`"${n}" regge il ghiaccio`, () => { expect(traverse(n, { ice: true }).ok).toBe(true); }, 60000);
});
