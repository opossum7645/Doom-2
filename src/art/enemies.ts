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

export type FoeKind = 'fante' | 'tiratore' | 'volante' | 'scudiero' | 'torretta' | 'saltatore' | 'bomba';
export const FOE_KINDS: FoeKind[] = ['fante', 'tiratore', 'volante', 'scudiero', 'torretta', 'saltatore', 'bomba'];

export function foeDef(kind: FoeKind, w: number, p: FoePal): RigDef {
  const id = `foe${w}-${kind}`, A = p.a, D = fade(A);
  const legs = (k: number) => ({
    leg1: part(20 * k, 24 * k, 10 * k, 6 * k, (c) => cel(c, limb(12 * k, 9 * k, 7 * k), mix(A, INK, 0.35), { sh: 2 })),
    leg2: part(28 * k, 26 * k, 11 * k, 5 * k, (c) => { cel(c, limb(10 * k, 7.5 * k, 7 * k), mix(A, INK, 0.2), { sh: 2 }); cel(c, blob([[-5 * k, 9 * k], [3 * k, 8 * k], [10 * k, 14 * k], [-5.5 * k, 14.5 * k]], 0.7), p.b, { sh: 1.5 }); }),
  });
  const arm = (col: string, k = 1) => part(18 * k, 22 * k, 9 * k, 6 * k, (c) => cel(c, limb(11 * k, 8.5 * k, 7 * k), col, { sh: 2 }));
  const hand = (col: string, k = 1) => part(20 * k, 26 * k, 10 * k, 6 * k, (c) => { cel(c, limb(10 * k, 8 * k, 8 * k), col, { sh: 2 }); cel(c, circ(0, 12 * k, 4.8 * k), mix(col, INK, 0.4), { sh: 1.6 }); });
  if (kind === 'fante' || kind === 'tiratore') {
    const ranged = kind === 'tiratore';
    const torso = part(42, 42, 21, 32, (c) => {
      cel(c, blob([[-8, 5], [-11.5, -10], [-9, -22], [0, -25], [9.5, -22], [12, -10], [8, 5]]), ranged ? p.b : A, { sh: 3.2, y0: -26, y1: 6 });
      if (ranged) { cel(c, poly([[-10, -19], [8, 3], [5, 6], [-12, -13]]), A, { lw: 1.6, sh: 1 }); }
      else { line(c, new Path2D('M-8 -12 Q0 -7 9 -12'), p.b, 2.4); cel(c, circ(1.5, -14, 4), p.g, { lw: 1.6, sh: 1.2 }); }
    });
    const head = part(48, 52, 23, 42, (c) => {
      c.save(); c.translate(0, -20); crest(c, p.crest, p); c.restore();
      if (ranged) { cel(c, blob([[-13, 2], [-14, -12], [-4, -23], [8, -20], [13.5, -9], [11, 2], [0, 4]]), p.b, { sh: 3, y0: -24, y1: 4 }); c.fillStyle = INK; c.fill(blob([[-1, -14], [9, -14], [11.5, -7], [8, 0], [-2, -1]])); c.fillStyle = mix(p.g, '#ffffff', 0.45); glow(c, 6, -7, 10, p.g, 0.8); c.fill(circ(6.4, -7, 3)); }
      else { cel(c, blob([[-11, 0], [-12, -12], [-6, -21], [5, -22], [12, -14], [12.5, -3], [6, 3], [-6, 3]]), A, { sh: 3.2, y0: -23, y1: 4 }); visor(c, 5, -9, p.g, 11); shine(c, -4, -16.5, 3, 1.3, 0.5); }
    });
    const weapon = ranged
      ? part(56, 26, 14, 13, (c) => { cel(c, rr(-8, -4.5, 34, 9, 3), mix(A, INK, 0.2), { sh: 2, metal: true, y0: -5, y1: 5 }); cel(c, blob([[22, -8], [38, -9], [38, 9], [22, 8]], 0.5), p.b, { sh: 2 }); glow(c, 36, 0, 12, p.g, 0.8); c.fillStyle = p.g; c.fill(circ(36, 0, 3.6, 5.4)); })
      : part(96, 24, 30, 12, (c) => { cel(c, rr(-28, -2, 70, 4, 2), mix(p.b, INK, 0.35), { lw: 1.8, sh: 1 }); cel(c, poly([[38, -8], [64, 0], [38, 8], [44, 0]]), p.g, { sh: 1.8, rim: '#ffffff' }); });
    return humanoid(id, 66, { hip: 25, torso: 23, shX: 9, shY: 19, arm: 10, leg: 11, hipX: 4 }, { torso, head, arm1: arm(ranged ? p.b : A), arm2: hand(A), farm1: arm(D), farm2: hand(D), ...legs(1) }, { weapon }, [{ n: 'weapon', p: 'armN2', x: 0, y: 12, part: 'weapon', z: 49 }]);
  }
  if (kind === 'scudiero') {
    const torso = part(66, 60, 33, 48, (c) => { cel(c, blob([[-14, 6], [-21, -14], [-17, -34], [0, -40], [18, -34], [22, -14], [14, 6]]), A, { sh: 4.5, y0: -42, y1: 8 }); cel(c, blob([[-15, -2], [0, 1], [16, -2], [15, 7], [-14, 7]]), p.b, { sh: 2 }); cel(c, circ(2, -20, 6), p.g, { lw: 1.8, sh: 1.6 }); });
    const head = part(50, 50, 24, 40, (c) => { c.save(); c.translate(0, -17); crest(c, p.crest, p); c.restore(); cel(c, blob([[-13, 2], [-13, -12], [-4, -19], [7, -19], [14, -11], [14, 2]]), mix(A, '#ffffff', 0.12), { sh: 3 }); visor(c, 5, -8, p.g, 12); });
    const shield = part(46, 88, 18, 44, (c) => {
      cel(c, blob([[-8, -36], [8, -40], [18, -30], [20, 0], [15, 30], [2, 40], [-9, 32], [-12, 0]], 0.8), p.b, { sh: 5, y0: -42, y1: 42, lw: 2.8 });
      line(c, blob([[-3, -29], [8, -32], [13, -24], [14, 0], [10, 24], [2, 32], [-4, 25], [-6, 0]], 0.8), rgba(p.g, 0.9), 1.8);
      for (let i = 0; i < 8; i++) { c.save(); c.translate(4, 0); c.rotate((i / 8) * TAU); cel(c, poly([[-3, -7], [0, -15], [3, -7]]), p.g, { lw: 1.3, sh: 1 }); c.restore(); } cel(c, circ(4, 0, 7), p.g, { sh: 2 });
    });
    return humanoid(id, 86, { hip: 27, torso: 37, shX: 16, shY: 31, arm: 14, leg: 12, hipX: 7 }, { torso, head, arm1: arm(A, 1.45), arm2: hand(A, 1.35), farm1: arm(D, 1.45), farm2: hand(D, 1.35), ...legs(1.3) }, { shield }, [{ n: 'shield', p: 'torso', x: 24, y: -18, part: 'shield', z: 60 }]);
  }
  if (kind === 'volante') {
    const body = part(56, 66, 28, 36, (c) => {
      c.save(); c.translate(0, -15); crest(c, p.crest, p); c.restore();
      cel(c, blob([[-16, 0], [-12, -13], [0, -18], [12, -13], [17, 0], [11, 13], [0, 18], [-11, 13]]), A, { sh: 4, y0: -18, y1: 18 });
      c.fillStyle = INK; c.fill(circ(5, 0, 10.5)); glow(c, 5, 0, 17, p.g, 0.7); c.fillStyle = p.g; c.fill(circ(6, 0, 7.4)); c.fillStyle = '#fffbe8'; c.fill(circ(7.4, -1, 3.6)); c.fillStyle = INK; c.fill(circ(8.4, -0.6, 1.8, 3.4)); shine(c, 2, -5.4, 2.6, 1.2, 0.9);
      cel(c, blob([[-4, 16], [4, 16], [2, 26], [0, 29], [-2, 26]]), p.b, { lw: 1.7, sh: 1.4 });
    });
    const wing = (col: string) => part(58, 44, 50, 30, (c) => { cel(c, blob([[0, 3], [-8, -8], [-26, -20], [-46, -20], [-36, -10], [-44, -4], [-28, 0], [-32, 8], [-14, 9]], 0.6), col, { sh: 3 }); line(c, new Path2D('M-4 0 Q-20 -12 -40 -17 M-6 3 Q-20 -2 -36 -4'), rgba(p.g, 0.8), 1.2); });
    return { id, height: 40, parts: { body, w1: wing(p.b), w2: wing(fade(p.b)) }, bones: [{ n: 'body', x: 0, y: -20, part: 'body', z: 10 }, { n: 'w2', p: 'body', x: 8, y: -8, part: 'w2', z: 1 }, { n: 'w1', p: 'body', x: -8, y: -6, part: 'w1', z: 20 }] };
  }
  if (kind === 'torretta') {
    const base = part(66, 40, 33, 38, (c) => { cel(c, poly([[-26, 0], [-18, -17], [18, -17], [26, 0]]), mix(A, INK, 0.25), { sh: 3.4, lw: 2.6 }); cel(c, rr(-13, -26, 26, 12, 4), p.b, { sh: 2.4 }); c.fillStyle = p.g; for (const x of [-14, 0, 14]) c.fill(circ(x, -7, 2.3)); });
    const gun = part(80, 64, 28, 38, (c) => { c.save(); c.translate(-4, -16); crest(c, p.crest, p); c.restore(); cel(c, rr(8, -7, 30, 14, 4), mix(A, INK, 0.15), { metal: true, y0: -8, y1: 8, sh: 2 }); cel(c, rr(34, -9.5, 8, 19, 3), p.b, { sh: 2 }); cel(c, circ(0, 0, 18), A, { sh: 4.6, y0: -18, y1: 18 }); visor(c, 6, -3, p.g, 12); glow(c, 42, 0, 9, p.g, 0.8); });
    return { id, height: 58, parts: { base, gun }, bones: [{ n: 'base', x: 0, y: 0, part: 'base', z: 1 }, { n: 'gun', p: 'base', x: 0, y: -40, part: 'gun', z: 5 }] };
  }
  if (kind === 'saltatore') {
    const body = part(66, 64, 32, 44, (c) => { c.save(); c.translate(-2, -21); crest(c, p.crest, p); c.restore(); cel(c, blob([[-22, 6], [-21, -10], [-7, -23], [10, -21], [22, -8], [22, 7], [8, 13], [-10, 13]]), A, { sh: 4.6, y0: -24, y1: 14 }); cel(c, blob([[-12, 12], [-6, 4], [14, 3], [20, 9], [7, 13.5]]), p.b, { lw: 1.6, sh: 2 }); visor(c, 9, -6, p.g, 14); line(c, new Path2D('M4 5 L8 9 L12 5 L16 9 L19 5'), INK, 1.8); });
    const l1 = part(24, 30, 12, 7, (c) => cel(c, limb(16, 12, 7), mix(A, INK, 0.2), { sh: 2.4 }));
    const l2 = part(34, 26, 12, 6, (c) => { cel(c, limb(12, 7, 6), mix(A, INK, 0.3), { sh: 2 }); cel(c, blob([[-6, 11], [6, 10], [15, 16], [-6, 17]], 0.7), p.b, { sh: 1.6 }); });
    return { id, height: 48, parts: { body, l1, l2 }, bones: [{ n: 'body', x: 0, y: -28, part: 'body', z: 10 }, { n: 'legF1', p: 'body', x: 8, y: 6, part: 'l1', z: 2 }, { n: 'legF2', p: 'legF1', x: 0, y: 15, part: 'l2', z: 1 }, { n: 'legN1', p: 'body', x: -10, y: 6, part: 'l1', z: 20 }, { n: 'legN2', p: 'legN1', x: 0, y: 15, part: 'l2', z: 19 }] };
  }
  const body = part(60, 66, 30, 44, (c) => { cel(c, rr(-5, -29, 10, 9, 2), p.b, { sh: 1.6 }); cel(c, circ(0, 0, 21), mix(A, INK, 0.3), { sh: 5, y0: -21, y1: 21 }); c.save(); c.translate(6, 0); c.fillStyle = INK; c.fill(circ(0, 0, 11, 10)); c.fillStyle = p.g; c.fill(circ(-3.4, -1, 3, 4.4)); c.fill(circ(5, -1, 3, 4.4)); line(c, new Path2D('M-7 -6.6 L-1 -4.4 M9 -6.6 L3 -4.4'), INK, 2.4); c.restore(); shine(c, -9, -11, 5, 2.4, 0.5); line(c, new Path2D('M0 -29 Q4 -38 11 -36'), INK, 3.4); line(c, new Path2D('M0 -29 Q4 -38 11 -36'), p.b, 1.6); });
  const foot = part(26, 20, 10, 5, (c) => { cel(c, limb(8, 6, 5), INK, { sh: 1 }); cel(c, blob([[-5, 7], [4, 6], [11, 11], [-5, 12]], 0.7), p.b, { sh: 1.4 }); });
  const spark = part(30, 30, 15, 15, (c) => glow(c, 0, 0, 14, p.g, 1));
  return { id, height: 48, parts: { body, foot, spark }, bones: [{ n: 'body', x: 0, y: -30, part: 'body', z: 10 }, { n: 'legF1', x: 7, y: -12, part: 'foot', z: 2 }, { n: 'legN1', x: -7, y: -12, part: 'foot', z: 20 }, { n: 'spark', p: 'body', x: 11, y: -36, part: 'spark', z: 30, add: true }] };
}
