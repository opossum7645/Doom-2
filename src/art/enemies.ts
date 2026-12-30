import { mix, rgba, TAU } from '../core/math';
import { blob, cel, circ, glow, limb, line, part, poly, rr, shine, type Ctx, INK } from './paint';
import { humanoid } from './humanoid';
import type { RigDef } from './rig';

export interface FoePal { a: string; b: string; g: string; crest: number }
const fade = (c: string) => mix(c, '#120a22', 0.42);

/** Dodici cimieri: ogni mondo ha la sua guardia riconoscibile a colpo d'occhio. */
function crest(c: Ctx, k: number, p: FoePal) {
  const o = { lw: 1.7, sh: 1.4 };
  switch (k) {
    case 0: cel(c, rr(-5, -13, 10, 12, 3), p.g, o); cel(c, poly([[-7, -12], [0, -19], [7, -12]]), p.a, o); break;
    case 1: cel(c, poly([[-3, 0], [-7, -9], [-1, -8], [-4, -19], [7, -7], [2, -7], [5, 0]]), p.g, o); break;
    case 2: cel(c, poly([[-9, 1], [-7, -9], [-2, -6], [2, -15], [6, -5], [10, 1]]), mix(p.a, '#6b7a3a', 0.5), o); break;
    case 3: for (let i = 0; i < 8; i++) { c.save(); c.translate(0, -7); c.rotate((i / 8) * TAU); cel(c, rr(-2, -10, 4, 5, 1), p.b, o); c.restore(); } cel(c, circ(0, -7, 6.5), p.b, o); c.fillStyle = INK; c.fill(circ(0, -7, 2.4)); break;
    case 4: cel(c, poly([[-10, 1], [0, -17], [2, -5]]), '#fff7e6', o); cel(c, poly([[2, -5], [0, -17], [11, 1]]), p.b, o); break;
    case 5: cel(c, blob([[-3, 1], [-9, -8], [-16, -5], [-11, -14], [0, -8], [11, -14], [16, -5], [9, -7], [3, 1]]), p.b, o); cel(c, circ(-15, -4, 2.8), p.g, o); cel(c, circ(15, -4, 2.8), p.g, o); break;
    case 6: c.save(); c.translate(0, -8); c.rotate(-0.3); line(c, circ(0, 0, 14, 4.5), INK, 4.5); line(c, circ(0, 0, 14, 4.5), p.g, 2.2); c.restore(); break;
    case 7: for (const s of [-1, 1]) { const q = new Path2D(`M${2 * s} 0 Q${4 * s} -14 ${14 * s} -17`); line(c, q, INK, 4); line(c, q, p.b, 1.8); cel(c, circ(14 * s, -17, 3), p.g, o); } break;
    case 8: cel(c, rr(-2, -13, 4, 13, 1), p.b, o); cel(c, rr(-7, -16, 14, 4.5, 2), p.b, o); break;
    case 9: cel(c, poly([[-7, -16], [7, -16], [0, -8], [7, 0], [-7, 0], [0, -8]]), p.g, o); break;
    case 10: for (const s of [-1, 0, 1]) cel(c, poly([[s * 7 - 3, 1], [s * 11, -14 - (s ? 0 : 6)], [s * 7 + 3, 1]]), p.b, o); break;
    default: for (let i = -2; i <= 2; i++) { c.save(); c.rotate(i * 0.45); cel(c, poly([[-2.6, -2], [0, -17 + Math.abs(i) * 3], [2.6, -2]]), p.g, o); c.restore(); }
  }
}
const visor = (c: Ctx, x: number, y: number, g: string, w = 9) => { c.fillStyle = INK; c.fill(rr(x - w / 2 - 1.5, y - 3.4, w + 3, 6.8, 3.2)); glow(c, x, y, 11, g, 0.6); c.fillStyle = mix(g, '#ffffff', 0.5); c.fill(rr(x - w / 2, y - 1.7, w, 3.4, 1.7)); };

export type FoeKind = 'fante' | 'tiratore' | 'volante' | 'scudiero' | 'torretta' | 'saltatore' | 'bomba' | 'giostra' | 'araldo' | 'mortaio';
export const FOE_KINDS: FoeKind[] = ['fante', 'tiratore', 'volante', 'scudiero', 'torretta', 'saltatore', 'bomba', 'giostra', 'araldo', 'mortaio'];

export function foeDef(kind: FoeKind, w: number, p: FoePal): RigDef {
  const id = `foe${w}-${kind}`, A = p.a, D = fade(A);
  const legs = (k: number) => ({
    leg1: part(20 * k, 24 * k, 10 * k, 6 * k, (c) => cel(c, limb(12 * k, 9 * k, 7 * k), mix(A, INK, 0.35), { sh: 2 })),
    leg2: part(28 * k, 26 * k, 11 * k, 5 * k, (c) => { cel(c, limb(10 * k, 7.5 * k, 7 * k), mix(A, INK, 0.2), { sh: 2 }); cel(c, blob([[-5 * k, 9 * k], [3 * k, 8 * k], [10 * k, 14 * k], [-5.5 * k, 14.5 * k]], 0.7), p.b, { sh: 1.5 }); }),
  });
  const arm = (col: string, k = 1) => part(18 * k, 22 * k, 9 * k, 6 * k, (c) => cel(c, limb(11 * k, 8.5 * k, 7 * k), col, { sh: 2 }));
  const hand = (col: string, k = 1) => part(20 * k, 26 * k, 10 * k, 6 * k, (c) => { cel(c, limb(10 * k, 8 * k, 8 * k), col, { sh: 2 }); cel(c, circ(0, 12 * k, 4.8 * k), mix(col, INK, 0.4), { sh: 1.6 }); });
  const dA = mix(A, INK, 0.3), strap = (c: Ctx, d: string, col: string, w = 3) => { line(c, new Path2D(d), INK, w + 2.2); line(c, new Path2D(d), col, w); };
  if (kind === 'fante' || kind === 'tiratore') {
    const ranged = kind === 'tiratore';
    const torso = part(ranged ? 60 : 44, ranged ? 58 : 44, ranged ? 38 : 22, 33, (c) => {
      if (ranged) { // stretto, mantellina corta, piastre leggere
        cel(c, blob([[-5, -22], [-20, -15], [-30, 2], [-26, 14], [-18, 9], [-13, 17], [-5, 2]], 0.7), p.b, { sh: 3, y0: -22, y1: 17 });
        cel(c, blob([[-6, 5], [-8.4, -9], [-8, -22], [0, -25], [8.4, -22], [9, -9], [6, 5]]), A, { sh: 2.8, y0: -25, y1: 6 }); cel(c, blob([[-7, -21], [3, -24], [6, -14], [-4, -9]], 0.7), p.b, { lw: 1.6, sh: 1.6 }); strap(c, 'M-7 -8 L7 1', dA, 2.4); cel(c, rr(-1, -4, 6, 5, 1.4), p.g, { lw: 1.4, sh: 1 });
      } else { // corazza a scaglie, segnata
        cel(c, blob([[-9, 6], [-12.5, -10], [-10, -22], [0, -25.500], [10.5, -22], [13, -10], [9, 6]]), A, { sh: 3.2, y0: -26, y1: 6 }); c.save(); c.clip(blob([[-9, 6], [-12.5, -10], [-10, -22], [0, -25.5], [10.5, -22], [13, -10], [9, 6]]));
        for (let y = 0; y < 5; y++) for (let x = -3; x < 4; x++) { const q = new Path2D(); q.arc(x * 5.4 + (y % 2) * 2.7, -16 + y * 5, 3, 0, Math.PI); line(c, q, rgba(INK, 0.42), 1.3); } line(c, new Path2D('M-9 -6 L-4 -11 M4 0 L9 -3'), rgba('#ffffff', 0.45), 1.2); c.restore();
        cel(c, blob([[-10, -21], [0, -25], [11, -21], [8, -16], [0, -18.5], [-7, -16]]), p.b, { lw: 1.6, sh: 1.4 }); cel(c, rr(-11, 1, 22, 5, 2), dA, { lw: 1.6, sh: 1 }); cel(c, circ(1, 3.4, 2.8), p.g, { lw: 1.3, sh: 0.8 }); }
    });
    const head = part(48, 52, 23, 42, (c) => {
      c.save(); c.translate(-1, -20); c.scale(0.82, 0.82); crest(c, p.crest, p); c.restore();
      if (ranged) { cel(c, blob([[-11, 2], [-13, -12], [-5, -22], [7, -20], [12, -10], [10, 2], [0, 4]]), A, { sh: 3, y0: -23, y1: 4 }); cel(c, blob([[-12, -8], [-10, 3], [1, 6], [-4, -2]]), p.b, { lw: 1.6, sh: 1.6 }); c.fillStyle = INK; c.fill(rr(-3, -13, 16, 8, 3)); cel(c, circ(7.6, -9, 5.4), dA, { lw: 1.7, sh: 1.2 }); glow(c, 8, -9, 11, p.g, 0.8); c.fillStyle = mix(p.g, '#ffffff', 0.4); c.fill(circ(8.2, -9, 3.2)); }
      else { cel(c, blob([[-8, -2], [-9, -11], [-3, -17], [7, -17], [11, -10], [10, -1], [4, 3.6], [-4, 2]]), '#c08d6b', { sh: 2.4, y0: -17, y1: 4 }); c.fillStyle = INK; c.fill(circ(4, -7.6, 1.6, 2)); c.fill(circ(9, -7.8, 1.4, 1.9)); line(c, new Path2D('M4 -1.6 L8.6 -2'), INK, 1.5); // la faccia si vede: è un soldato
        cel(c, blob([[-11, -7], [-11.5, -15], [-5, -23], [5, -23.5], [12.5, -16], [12.8, -10.5], [2, -12], [-6, -9]]), A, { sh: 3, y0: -23, y1: -6 }); cel(c, rr(5.6, -13, 3, 8, 1.4), p.b, { lw: 1.4, sh: 0.8 }); line(c, new Path2D('M-10.6 -9.4 L-6 -11.6 L2 -14 L12.4 -12.6'), p.b, 1.9); shine(c, -4, -18, 3, 1.3, 0.5); }
    });
    const weapon = ranged
      ? part(64, 34, 16, 19, (c) => { cel(c, rr(-10, -4, 36, 8, 2.4), dA, { sh: 1.8, metal: true, y0: -4, y1: 4 }); cel(c, rr(24, -2.6, 18, 5.2, 1.6), p.b, { lw: 1.7, sh: 1, metal: true, y0: -3, y1: 3 }); cel(c, rr(3, -11, 15, 5, 2), p.b, { lw: 1.6, sh: 1 }); c.fillStyle = p.g; c.fill(circ(17, -8.5, 2)); line(c, new Path2D('M7 -6 V-4 M14 -6 V-4'), INK, 2); cel(c, rr(4, 3, 8, 10, 2), p.g, { lw: 1.6, sh: 1.4, y0: 3, y1: 13 }); glow(c, 42, 0, 9, p.g, 0.7); })
      : part(88, 26, 28, 13, (c) => { cel(c, rr(-26, -2.2, 62, 4.4, 2), '#7a5236', { lw: 1.8, sh: 1 }); cel(c, rr(29, -4, 8, 8, 2), p.b, { lw: 1.5, sh: 1 }); cel(c, poly([[36, -4], [42, -8], [58, 0], [42, 8], [36, 4]]), '#d6dbe6', { metal: true, sh: 1.8, y0: -8, y1: 8 }); line(c, new Path2D('M30 3 Q26 10 32 12'), p.g, 2.2); });
    const band = ranged ? hand(D) : part(20, 26, 10, 6, (c) => { cel(c, limb(10, 8, 8), D, { sh: 2 }); cel(c, rr(-5.4, 1, 10.8, 5, 1.4), p.g, { lw: 1.4, sh: 1 }); cel(c, circ(0, 12, 4.8), mix(D, INK, 0.4), { sh: 1.6 }); });
    const guardArm = ranged ? part(24, 28, 12, 6, (c) => { cel(c, limb(10, 7, 7), A, { sh: 1.6 }); cel(c, poly([[-7, 0], [7, -1], [8, 10], [-6, 11]]), p.b, { metal: true, lw: 1.7, sh: 1.4, y0: 0, y1: 11 }); cel(c, circ(0, 13, 4.4), mix(A, INK, 0.4), { sh: 1.4 }); }) : hand(A);
    const lg = legs(ranged ? 0.92 : 1), odd = part(28, 26, 11, 5, (c) => { cel(c, limb(10, 7.5, 7), mix(A, INK, 0.35), { sh: 2 }); cel(c, rr(-4.6, 0, 9.6, 7, 2), p.g, { lw: 1.4, sh: 1.2 }); cel(c, blob([[-5, 9], [3, 8], [10, 14], [-5.5, 14.5]], 0.7), mix(p.b, INK, 0.3), { sh: 1.5 }); });
    return humanoid(id, 66, { hip: 25, torso: 23, shX: ranged ? 7.5 : 10, shY: 19, arm: 10, leg: 11, hipX: 4 }, { torso, head, arm1: arm(A), arm2: guardArm, farm1: arm(D), farm2: band, ...lg, ...(ranged ? {} : { fleg1: lg.leg1, fleg2: odd }) }, { weapon }, [{ n: 'weapon', p: 'armN2', x: 0, y: 12, part: 'weapon', z: 49 }]);
  }
  if (kind === 'scudiero') {
    const torso = part(74, 62, 37, 49, (c) => { cel(c, blob([[-14, 6], [-20, -14], [-17, -34], [0, -40], [18, -34], [21, -14], [14, 6]]), A, { sh: 4.5, y0: -42, y1: 8 }); for (let i = 0; i < 3; i++) cel(c, blob([[-26 + i * 3, -36 + i * 7], [-10, -41 + i * 7], [-7, -33 + i * 7], [-24 + i * 3, -27 + i * 7]], 0.7), i % 2 ? A : p.b, { lw: 1.8, sh: 1.8, y0: -41 + i * 7, y1: -26 + i * 7 }); cel(c, blob([[-15, -3], [0, 0], [16, -3], [15, 7], [-14, 7]]), dA, { sh: 2 }); cel(c, rr(-4, -2, 10, 8, 2), p.g, { lw: 1.6, sh: 1.2 }); });
    const head = part(50, 50, 24, 40, (c) => { c.save(); c.translate(0, -19); c.scale(0.85, 0.85); crest(c, p.crest, p); c.restore(); cel(c, blob([[-13, 3], [-13.5, -14], [-6, -21], [8, -21], [15, -13], [14, 3], [2, 6]], 0.8), A, { sh: 3, y0: -21, y1: 6 }); cel(c, rr(-7, -12.500, 22, 8.4, 2), p.b, { lw: 1.6, sh: 1.2 }); c.fillStyle = INK; c.fill(rr(-3, -10, 17, 3.6, 1.4)); glow(c, 6, -8.2, 9, p.g, 0.7); c.fillStyle = mix(p.g, '#ffffff', 0.4); c.fill(rr(2, -9.2, 10, 1.9, 0.9)); for (const y of [-1.6, 1.2]) line(c, new Path2D(`M4 ${y} H12`), INK, 1.3); });
    const shield = part(50, 100, 18, 50, (c) => {
      cel(c, poly([[-9, -40], [6, -46], [20, -40], [22, 32], [6, 46], [-11, 34]]), dA, { sh: 5, y0: -46, y1: 46, lw: 2.8 }); cel(c, poly([[-4, -34], [6, -38], [15, -34], [16.5, 27], [6, 37], [-5.5, 29]]), p.b, { sh: 4, lw: 1.9, y0: -38, y1: 37 });
      line(c, new Path2D('M-4 -20 H15 M-5 18 H16'), rgba(INK, 0.5), 2); line(c, new Path2D('M0 -29 L4 -24 M9 22 L13 27 L11 30 M-2 6 L2 11'), rgba(INK, 0.45), 1.4); for (const [x, y] of [[-6, -34], [17, -34], [-7, 28], [18, 27]]) cel(c, circ(x, y, 2.2), p.g, { lw: 1.1, sh: 0.6 });
      cel(c, circ(8, 0, 10.5), A, { metal: true, sh: 3, y0: -11, y1: 11 }); cel(c, poly([[5, -6], [27, 0], [5, 6]]), p.g, { metal: true, lw: 1.8, sh: 1.8, y0: -6, y1: 6 });
    });
    return humanoid(id, 86, { hip: 27, torso: 37, shX: 16, shY: 31, arm: 14, leg: 12, hipX: 7 }, { torso, head, arm1: arm(A, 1.45), arm2: hand(A, 1.35), farm1: arm(D, 1.45), farm2: hand(D, 1.35), ...legs(1.35) }, { shield }, [{ n: 'shield', p: 'torso', x: 22, y: -16, part: 'shield', z: 60 }]);
  }
  if (kind === 'volante') { // un soldato leggero con due ali a pannelli e l'elmo affusolato
    const body = part(76, 78, 34, 38, (c) => {
      cel(c, blob([[-10, 4], [-20, 14], [-28, 26], [-20, 27], [-10, 18], [-2, 8]], 0.7), dA, { sh: 2, y0: 4, y1: 27 }); cel(c, blob([[-3, 6], [-10, 20], [-16, 33], [-8, 32], [0, 20], [6, 8]], 0.7), dA, { sh: 2, y0: 6, y1: 33 }); cel(c, blob([[-29, 24], [-20, 28], [-26, 33], [-34, 28]]), p.b, { lw: 1.4, sh: 1 }); cel(c, blob([[-17, 30], [-8, 32], [-11, 38], [-20, 35]]), p.b, { lw: 1.4, sh: 1 });
      cel(c, blob([[-13, 5], [-11, -7], [-1, -11], [10, -7], [9, 5], [0, 11]]), A, { sh: 3, y0: -11, y1: 11 }); strap(c, 'M-9 -6 L6 8', p.b, 2); cel(c, circ(1, 0, 3.4), p.g, { lw: 1.3, sh: 1 }); cel(c, blob([[6, -4], [18, 2], [24, 8], [20, 11], [10, 7], [4, 3]], 0.7), A, { lw: 1.7, sh: 1.6 }); c.fillStyle = INK; cel(c, circ(23, 9, 3.6), dA, { lw: 1.4, sh: 0.8 });
      c.save(); c.translate(6, -23); c.rotate(0.3); c.scale(0.62, 0.62); crest(c, p.crest, p); c.restore(); cel(c, blob([[-3, -10], [-8, -21], [2, -28], [14, -24], [26, -13], [14, -9]], 0.8), A, { sh: 2.6, y0: -28, y1: -9 }); c.fillStyle = INK; c.fill(blob([[8, -20], [20, -14.500], [12, -12.5], [6, -14]])); glow(c, 13, -16, 9, p.g, 0.8); c.fillStyle = mix(p.g, '#ffffff', 0.45); c.fill(circ(13, -16, 2.3));
    });
    const wing = (col: string, tr: string) => part(64, 50, 56, 34, (c) => { for (const [q, k] of [[[[0, 2], [-16, -14], [-50, -28], [-44, -14], [-18, -2]], 0], [[[0, 4], [-18, -4], [-50, -10], [-42, 2], [-16, 6]], 1], [[[0, 7], [-16, 4], [-40, 7], [-30, 13], [-10, 13]], 2]] as [[number, number][], number][]) { cel(c, poly(q), k % 2 ? tr : col, { sh: 2.2, lw: 2, metal: true, y0: -28, y1: 13 }); } cel(c, circ(-3, 4, 5), tr, { lw: 1.6, sh: 1.2 }); glow(c, -3, 4, 8, p.g, 0.6); });
    return { id, height: 40, parts: { body, w1: wing(p.b, A), w2: wing(fade(p.b), fade(A)) }, bones: [{ n: 'body', x: 0, y: -20, part: 'body', z: 10 }, { n: 'w2', p: 'body', x: 0, y: -8, part: 'w2', z: 1 }, { n: 'w1', p: 'body', x: -7, y: -6, part: 'w1', z: 20 }] };
  }
  if (kind === 'torretta') { // treppiede, colonna corazzata, due sensori come occhi
    const base = part(74, 48, 37, 46, (c) => { for (const x of [-1, 0, 1]) { strap(c, `M${x * 5} -22 L${x * 25} -2`, p.b, 5); cel(c, rr(x * 25 - 7, -5, 14, 5, 2), dA, { lw: 1.8, sh: 1 }); } cel(c, blob([[-9, -42], [9, -42], [13, -20], [8, -12], [-8, -12], [-13, -20]], 0.6), A, { sh: 3.4, y0: -42, y1: -12, lw: 2.4 }); line(c, new Path2D('M-11 -29 H11 M-12 -20 H12'), rgba(INK, 0.5), 1.8); c.fillStyle = p.g; c.fill(circ(0, -24.5, 2.4)); });
    const gun = part(84, 64, 30, 40, (c) => { c.save(); c.translate(-6, -15); c.scale(0.8, 0.8); crest(c, p.crest, p); c.restore(); cel(c, rr(8, -6, 32, 12, 3), dA, { metal: true, y0: -7, y1: 7, sh: 2 }); cel(c, rr(20, -8, 5, 16, 2), p.b, { lw: 1.6, sh: 1 }); cel(c, rr(37, -8.5, 7, 17, 2.4), p.b, { sh: 1.6 }); cel(c, blob([[-20, 0], [-15, -13], [4, -16], [16, -9], [16, 9], [4, 14], [-15, 11]], 0.7), A, { sh: 4.2, y0: -16, y1: 14 }); line(c, circ(-3, 0, 7), INK, 4.6); line(c, circ(-3, 0, 7), p.g, 2.4); for (const y of [-9, 8]) { cel(c, circ(12, y, 4.6), p.b, { lw: 1.6, sh: 1 }); glow(c, 13, y, 9, p.g, 0.8); c.fillStyle = mix(p.g, '#ffffff', 0.5); c.fill(circ(13, y, 2.3)); } glow(c, 44, 0, 9, p.g, 0.8); });
    return { id, height: 58, parts: { base, gun }, bones: [{ n: 'base', x: 0, y: 0, part: 'base', z: 1 }, { n: 'gun', p: 'base', x: 0, y: -42, part: 'gun', z: 5 }] };
  }
  if (kind === 'saltatore') { // magro, elastico, ginocchiere enormi e molle alle caviglie
    const body = part(64, 72, 30, 54, (c) => { cel(c, blob([[-14, 8], [-15, -4], [-7, -18], [5, -20], [12, -10], [9, 4], [2, 11], [-8, 12]]), A, { sh: 3.4, y0: -20, y1: 12 }); strap(c, 'M-12 -8 L8 4', p.b, 2.6); cel(c, blob([[6, -14], [16, -8], [24, 2], [19, 5], [9, -2]], 0.7), dA, { lw: 1.7, sh: 1.6 }); cel(c, circ(22, 4, 4), p.b, { lw: 1.5, sh: 1 }); cel(c, blob([[-9, -14], [-18, -4], [-22, 6], [-16, 7], [-8, -3]], 0.7), dA, { lw: 1.7, sh: 1.6 });
      c.save(); c.translate(3, -38); c.scale(0.75, 0.75); crest(c, p.crest, p); c.restore(); cel(c, blob([[1, -20], [-3, -30], [4, -38], [15, -36], [19, -27], [13, -18]]), '#c08d6b', { sh: 2.2, y0: -38, y1: -18 }); for (const x of [10.5, 15.6]) { c.fillStyle = INK; c.fill(circ(x, -28.5, 1.5, 2.1)); } line(c, new Path2D('M8 -22 Q12 -19.6 16 -23'), INK, 1.6); cel(c, blob([[-5, -22], [-7, -34], [2, -42], [15, -40], [20, -33], [9, -34], [2, -29], [0, -20]]), A, { sh: 2.4, y0: -42, y1: -20 }); line(c, new Path2D('M20 -33 L9 -34 L2 -29 L0 -20'), p.g, 1.8); });
    const l1 = part(32, 34, 16, 8, (c) => { cel(c, limb(16, 8, 6), dA, { sh: 1.8 }); cel(c, blob([[-7, 9], [4, 6], [11, 13], [7, 22], [-5, 21]]), p.b, { sh: 2.4, y0: 6, y1: 22 }); c.fillStyle = p.g; c.fill(circ(3.4, 14, 2.2)); });
    const l2 = part(36, 30, 13, 6, (c) => { cel(c, limb(9, 6, 5), dA, { sh: 1.4 }); for (let i = 0; i < 3; i++) strap(c, `M-4 ${5 + i * 2.8} L4 ${6.4 + i * 2.8}`, p.g, 1.6); cel(c, blob([[-6, 12], [6, 11], [15, 17], [-6, 18]], 0.7), p.b, { sh: 1.6 }); });
    return { id, height: 48, parts: { body, l1, l2 }, bones: [{ n: 'body', x: 0, y: -28, part: 'body', z: 10 }, { n: 'legF1', p: 'body', x: 4, y: 6, part: 'l1', z: 2 }, { n: 'legF2', p: 'legF1', x: 0, y: 15, part: 'l2', z: 1 }, { n: 'legN1', p: 'body', x: -7, y: 6, part: 'l1', z: 20 }, { n: 'legN2', p: 'legN1', x: 0, y: 15, part: 'l2', z: 19 }] };
  }
  if (kind === 'giostra') { // telaio circolare su una ruota, quattro bracci, il nucleo in gabbia
    const wheel = part(60, 60, 30, 30, (c) => { cel(c, circ(0, 0, 23), dA, { sh: 4, y0: -23, y1: 23, lw: 2.8 }); cel(c, circ(0, 0, 17), p.b, { sh: 3, y0: -17, y1: 17 }); for (let i = 0; i < 4; i++) { c.save(); c.rotate((i / 4) * TAU); cel(c, rr(-3, -27, 6, 24, 2), A, { metal: true, lw: 1.7, sh: 1.2, y0: -27, y1: -3 }); c.restore(); } cel(c, circ(0, 0, 6), p.g, { sh: 1.6 }); });
    const body = part(80, 84, 38, 66, (c) => {
      for (const a of [-2.7, -0.45]) { c.save(); c.translate(0, -24); c.rotate(a); cel(c, rr(18, -3.4, 14, 6.8, 2), p.b, { metal: true, lw: 1.7, sh: 1.2, y0: -4, y1: 4 }); cel(c, poly([[30, -6], [40, 0], [30, 6]]), p.g, { lw: 1.6, sh: 1.2 }); c.restore(); }
      cel(c, poly([[-10, 10], [-14, -4], [14, -4], [10, 10]]), dA, { sh: 2 }); cel(c, circ(0, -24, 24), A, { sh: 4.6, y0: -48, y1: 0, lw: 2.6 }); cel(c, circ(0, -24, 18), dA, { sh: 3, lw: 1.8, y0: -42, y1: -6 }); glow(c, 0, -24, 22, p.g, 0.9); cel(c, circ(0, -24, 9.5), p.g, { sh: 2.4, lw: 1.8, light: '#ffffff', y0: -34, y1: -14 });
      for (const x of [-10, 0, 10]) strap(c, `M${x * 0.55} -41 Q${x * 1.5} -24 ${x * 0.55} -7`, p.b, 2); strap(c, 'M-17.500 -24 H17.5', p.b, 2); c.save(); c.translate(0, -48); c.scale(0.9, 0.9); crest(c, p.crest, p); c.restore(); });
    const lance = part(130, 40, 34, 20, (c) => { cel(c, rr(-30, -3.6, 58, 7.2, 3), p.b, { lw: 1.8, sh: 1.2, metal: true, y0: -4, y1: 4 }); cel(c, poly([[20, -12], [34, -7], [90, 0], [34, 7], [20, 12], [25, 0]]), p.g, { sh: 3, rim: '#ffffff', y0: -12, y1: 12 }); line(c, new Path2D('M38 -5 L45 4 M52 -4 L58 3'), rgba(INK, 0.6), 2); });
    return { id, height: 84, parts: { wheel, body, lance }, bones: [{ n: 'wheel', x: 0, y: -23, part: 'wheel', z: 5 }, { n: 'body', x: 0, y: -36, part: 'body', z: 10 }, { n: 'lance', p: 'body', x: 6, y: -13, part: 'lance', z: 30 }] };
  }
  if (kind === 'araldo') { // veste a pannelli, spalle da cerimonia, maschera, medaglione, asta con campanella e prisma
    const body = part(80, 100, 40, 92, (c) => {
      for (const [q, col] of [[[[-14, -48], [-28, -2], [-16, -6], [-10, 1], [-4, -44]], p.b], [[[14, -48], [28, -2], [17, -6], [11, 1], [4, -44]], p.b], [[[-7, -50], [8, -50], [12, -5], [3, 2], [-1, -5], [-8, 1]], A]] as [[number, number][], string][]) cel(c, poly(q), col, { sh: 3.4, y0: -50, y1: 2, lw: 2.2 }); line(c, new Path2D('M-1 -34 L0 -8'), p.g, 1.7);
      for (const k of [-1, 1]) { cel(c, blob([[k * 6, -56], [k * 24, -58], [k * 29, -48], [k * 16, -42], [k * 6, -46]], 0.7), A, { sh: 2.4, y0: -58, y1: -42 }); cel(c, circ(k * 25, -51, 2.6), p.g, { lw: 1.2, sh: 0.8 }); for (let i = 0; i < 3; i++) line(c, new Path2D(`M${k * (15 + i * 4.4)} -44 V-37`), p.g, 1.8); }
      glow(c, 0, -42, 15, p.g, 0.9); cel(c, circ(0, -42, 6.4), p.g, { lw: 1.8, sh: 1.6, light: '#ffffff' }); c.save(); c.translate(1, -77); crest(c, p.crest, p); c.restore();
      cel(c, blob([[-11, -54], [-13, -68], [-5, -79], [7, -79], [14, -68], [11, -55], [0, -50]]), p.b, { sh: 3.2, y0: -79, y1: -50 }); cel(c, blob([[-3, -56], [-5, -69], [3, -75], [12, -71], [12, -60], [5, -52]]), '#f0e6d6', { lw: 1.7, sh: 2, dark: '#8a7a8a', y0: -75, y1: -52 }); for (const x of [3, 9]) { c.fillStyle = INK; c.fill(circ(x, -65, 1.7, 2.7)); } line(c, new Path2D('M6 -62 V-57'), INK, 1.3); });
    const staff = part(56, 132, 24, 96, (c) => { cel(c, rr(-2.4, -80, 4.8, 112, 2), '#7a5236', { lw: 1.8, sh: 1 }); strap(c, 'M0 -78 H17 V-70', p.b, 3); cel(c, blob([[12, -69], [22, -69], [24, -60], [28, -54], [7, -54], [11, -60]], 0.6), p.g, { metal: true, lw: 1.8, sh: 1.8, y0: -69, y1: -54 }); cel(c, circ(17.5, -51, 2.8), dA, { lw: 1.3, sh: 0.8 }); glow(c, 0, -86, 15, p.g, 0.9); cel(c, poly([[0, -96], [8, -86], [0, -74], [-8, -86]]), mix(p.g, '#ffffff', 0.35), { lw: 1.9, sh: 2, y0: -96, y1: -74 }); line(c, new Path2D('M0 -96 V-74 M-8 -86 H8'), rgba(INK, 0.4), 1.2); });
    return { id, height: 80, parts: { body, staff }, bones: [{ n: 'body', x: 0, y: 0, part: 'body', z: 10 }, { n: 'staff', p: 'body', x: 24, y: -30, part: 'staff', z: 20 }] };
  }
  if (kind === 'mortaio') { // affusto basso, un cannone enorme, le munizioni di lato e le strisce di pericolo
    const body = part(88, 48, 44, 34, (c) => { cel(c, poly([[-32, 6], [-30, -10], [-18, -17], [22, -16], [33, -6], [32, 7]]), A, { sh: 4.6, y0: -17, y1: 8, lw: 2.6 }); c.save(); c.clip(rr(-30, -1, 61, 7, 2)); c.fillStyle = p.g; c.fillRect(-32, -1, 64, 7); c.fillStyle = INK; for (let x = -34; x < 34; x += 10) c.fill(poly([[x, 6], [x + 5, -1], [x + 10, -1], [x + 5, 6]])); c.restore(); line(c, rr(-30, -1, 61, 7, 2), INK, 1.8); for (const x of [10, 18, 26]) { cel(c, circ(x, -13 - (x === 18 ? 5 : 0), 5.4), dA, { lw: 1.7, sh: 1.6 }); c.fillStyle = p.g; c.fill(circ(x + 1, -14 - (x === 18 ? 5 : 0), 1.7)); } visor(c, 27, -4, p.g, 8); });
    const tube = part(60, 80, 30, 64, (c) => { cel(c, blob([[-13, 8], [-14, -20], [-17, -48], [17, -48], [14, -20], [13, 8]], 0.5), p.b, { sh: 4.6, metal: true, y0: -50, y1: 8, lw: 2.6 }); cel(c, rr(-20, -56, 40, 11, 4), A, { sh: 2.2, lw: 2.2 }); c.fillStyle = INK; c.fill(circ(0, -55, 14, 3)); glow(c, 0, -56, 15, p.g, 0.8); for (const y of [-32, -12]) cel(c, rr(-16, y, 32, 5.5, 2), dA, { lw: 1.6, sh: 1 }); c.save(); c.translate(-13, -20); c.rotate(-1.2); c.scale(0.7, 0.7); crest(c, p.crest, p); c.restore(); });
    const leg = part(34, 30, 13, 6, (c) => { strap(c, 'M0 0 L6 14', p.b, 5); cel(c, rr(-3, 13, 19, 6, 2), dA, { lw: 1.8, sh: 1.2 }); });
    return { id, height: 56, parts: { body, tube, leg }, bones: [{ n: 'body', x: 0, y: -20, part: 'body', z: 10 }, { n: 'tube', p: 'body', x: -10, y: -12, r: 0.22, part: 'tube', z: 8 }, { n: 'l1', p: 'body', x: 17, y: 3, part: 'leg', z: 12 }, { n: 'l2', p: 'body', x: -6, y: 4, part: 'leg', z: 4 }, { n: 'l3', p: 'body', x: -26, y: 3, part: 'leg', z: 12 }] };
  }
  // bomba: automa basso, petali di metallo intorno a un nucleo arancio, valvole dietro, un faro davanti
  const body = part(68, 70, 34, 46, (c) => {
    for (const y of [-13, -4]) cel(c, rr(-31, y, 13, 6, 2), dA, { lw: 1.6, sh: 1 }); glow(c, 0, -2, 30, '#ff8a3a', 0.8); cel(c, circ(0, -2, 17), '#ff8a3a', { sh: 5, light: '#fff0b0', dark: '#a8321f', y0: -19, y1: 15 });
    for (let i = 0; i < 6; i++) { c.save(); c.translate(0, -2); c.rotate((i / 6) * TAU + 0.26); cel(c, blob([[-8.6, -10], [-7, -20], [0, -24], [7, -20], [8.6, -10], [0, -6.500]], 0.8), i % 2 ? A : p.b, { metal: true, sh: 2.2, lw: 2, y0: -24, y1: -7 }); c.restore(); }
    c.fillStyle = INK; c.fill(circ(2, -2, 8.5)); c.fillStyle = '#ffd08a'; c.fill(circ(-1.4, -3, 2, 3)); c.fill(circ(5.4, -3, 2, 3)); line(c, new Path2D('M-4.500 -7 L-0.4 -5.4 M8.5 -7 L4.6 -5.4'), INK, 2); cel(c, circ(20, 6, 4.6), dA, { lw: 1.6, sh: 1 }); glow(c, 21, 6, 9, p.g, 0.9); c.fillStyle = '#fff8e0'; c.fill(circ(21, 6, 2.4)); line(c, new Path2D('M0 -25 Q4 -36 11 -35'), INK, 3.4); line(c, new Path2D('M0 -25 Q4 -36 11 -35'), p.b, 1.6); });
  const foot = part(26, 20, 10, 5, (c) => { cel(c, limb(8, 6, 5), INK, { sh: 1 }); cel(c, blob([[-5, 7], [4, 6], [11, 11], [-5, 12]], 0.7), p.b, { sh: 1.4 }); });
  const spark = part(30, 30, 15, 15, (c) => glow(c, 0, 0, 14, p.g, 1));
  return { id, height: 48, parts: { body, foot, spark }, bones: [{ n: 'body', x: 0, y: -30, part: 'body', z: 10 }, { n: 'legF1', x: 7, y: -12, part: 'foot', z: 2 }, { n: 'legN1', x: -7, y: -12, part: 'foot', z: 20 }, { n: 'spark', p: 'body', x: 11, y: -35, part: 'spark', z: 30, add: true }] };
}
