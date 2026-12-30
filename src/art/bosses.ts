import { mix, rgba, rng, TAU } from '../core/math';
import { blob, cel, circ, glow, limb, line, neon, part, poly, rr, shine, INK, type Ctx, type Part } from './paint';
import { humanoid, type HumanParts } from './humanoid';
import type { Bone, RigDef } from './rig';

const fade = (c: string) => mix(c, '#120a22', 0.4);
const dk = (c: string, t = 0.35) => mix(c, INK, t);
const S = 2;
const P = (w: number, h: number, ox: number, oy: number, d: (c: Ctx) => void) => part(w, h, ox, oy, d, S);
/** Arti generici: ogni custode poi aggiunge i suoi dettagli. */
function limbs(o: { a: string; b: string; hand: string; aw?: number; al?: number; lw?: number; ll?: number; boot?: string; legs?: boolean; cuff?: (c: Ctx, dim: boolean) => void; knee?: (c: Ctx, dim: boolean) => void }): Omit<HumanParts, 'torso' | 'head'> {
  const aw = o.aw ?? 12, al = o.al ?? 18, lw = o.lw ?? 15, ll = o.ll ?? 24;
  const mk = (dim: boolean) => {
    const f = (c: string) => (dim ? fade(c) : c);
    return {
      arm1: P(aw * 2.4, al + aw * 1.7, aw * 1.2, aw * 0.8, (c) => cel(c, limb(al, aw, aw * 0.82), f(o.a), { sh: aw * 0.22, y0: -5, y1: al + 6 })),
      arm2: P(aw * 3.4, al + aw * 3, aw * 1.7, aw * 0.8, (c) => {
        cel(c, limb(al, aw * 0.86, aw * 0.8), f(o.b), { sh: aw * 0.22, y0: -5, y1: al + 6 });
        cel(c, blob([[-aw * 0.42, al - 1], [aw * 0.42, al - 1], [aw * 0.5, al + aw * 0.6], [0, al + aw * 0.95], [-aw * 0.5, al + aw * 0.55]]), f(o.hand), { sh: 2 }); o.cuff?.(c, dim);
      }),
      leg1: P(lw * 2.4, ll + lw * 1.7, lw * 1.2, lw * 0.8, (c) => cel(c, limb(ll, lw, lw * 0.78), f(dk(o.a, 0.2)), { sh: lw * 0.22, y0: -5, y1: ll + 6 })),
      leg2: P(lw * 3.2, ll + lw * 2, lw * 1.2, lw * 0.8, (c) => {
        cel(c, limb(ll - 2, lw * 0.8, lw * 0.7), f(o.b), { sh: lw * 0.2, y0: -5, y1: ll + 6 });
        cel(c, blob([[-lw * 0.42, ll - lw * 0.35], [lw * 0.3, ll - lw * 0.35], [lw * 1.05, ll + lw * 0.34], [-lw * 0.46, ll + lw * 0.36]], 0.7), f(o.boot ?? dk(o.b)), { sh: 2 }); o.knee?.(c, dim);
      }),
    };
  };
  const n = mk(false), f = mk(true);
  return { arm1: n.arm1, arm2: n.arm2, farm1: f.arm1, farm2: f.arm2, ...(o.legs === false ? {} : { leg1: n.leg1, leg2: n.leg2, fleg1: f.leg1, fleg2: f.leg2 }) };
}
const eyes = (c: Ctx, pts: [number, number][], g: string, r = 2.4) => { for (const [x, y] of pts) { glow(c, x, y, r * 4, g, 0.8); c.fillStyle = mix(g, '#ffffff', 0.6); c.fill(circ(x, y, r, r * 0.8)); } };

// 1 — Bastiana, la Muraglia: una guardiana del faro con un portello stagno rotondo per scudo.
function bastiana(): RigDef {
  const T = '#1f7f86', I = '#f0e2c4', G = '#ff8a5c', B = '#c98a3a';
  const torso = P(92, 84, 46, 70, (c) => {
    cel(c, blob([[-15, 8], [-23, -18], [-24, -42], [0, -52], [25, -42], [24, -18], [15, 8]]), T, { sh: 6, y0: -54, y1: 10 });
    cel(c, blob([[-17, -44], [0, -50], [18, -44], [14, -26], [0, -18], [-14, -26]]), I, { sh: 4, y0: -50, y1: -18 });
    // finestrelle di faro sulla corazza
    for (const x of [-7, 0, 7]) { c.fillStyle = INK; c.fill(rr(x - 2.6, -41, 5.2, 11, 2.6)); glow(c, x, -35, 7, G, 0.8); c.fillStyle = G; c.fill(rr(x - 1.4, -39.6, 2.8, 8.4, 1.4)); }
    cel(c, blob([[-17, -4], [0, 0], [17, -4], [17, 7], [0, 11], [-17, 7]]), B, { metal: true, sh: 2, y0: -5, y1: 11 });
  });
  const head = P(70, 82, 34, 64, (c) => {
    // treccia di gomena
    for (let i = 0; i < 6; i++) cel(c, circ(-13 - i * 1.6, -14 + i * 5.6, 5.4 - i * 0.3, 4.4), I, { lw: 1.7, sh: 1.6 });
    // elmo-lanterna
    cel(c, rr(-13, -32, 28, 33, 7), T, { sh: 4, y0: -32, y1: 2 });
    c.fillStyle = INK; c.fill(rr(-5, -27, 19, 20, 4)); glow(c, 5, -17, 20, G, 0.9); c.fillStyle = mix(G, '#fff2c8', 0.55); c.fill(rr(-3, -25, 15, 16, 3));
    line(c, new Path2D('M4.5 -26 L4.5 -8 M-4 -17 L13 -17'), INK, 2.2);
    cel(c, poly([[-18, -31], [1, -48], [20, -31]]), B, { metal: true, sh: 3, y0: -48, y1: -30 }); cel(c, circ(1, -50, 4), I, { sh: 1.4 });
    cel(c, blob([[-14, -3], [16, -3], [13, 5], [-11, 5]]), I, { sh: 2 });
  });
  const shield = P(120, 168, 40, 84, (c) => {
    // portello stagno del faro: una porta rotonda, cerchiata di ferro, che fa da scudo
    const X = 14, Y = -2;
    cel(c, circ(X, Y, 52), B, { metal: true, sh: 8, y0: Y - 52, y1: Y + 52, lw: 3.4 });
    cel(c, circ(X, Y, 44), I, { sh: 7, y0: Y - 44, y1: Y + 44 });
    cel(c, circ(X, Y, 33), T, { sh: 6, y0: Y - 33, y1: Y + 33 });
    for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU; cel(c, circ(X + Math.cos(q) * 48, Y + Math.sin(q) * 48, 2.4), I, { lw: 1.2, sh: 0.8 }); }
    for (let i = 0; i < 4; i++) { c.save(); c.translate(X, Y); c.rotate(i * (TAU / 4) + 0.785); cel(c, rr(-3.4, -42, 6.8, 18, 2.4), B, { metal: true, lw: 1.6, sh: 1.2, y0: -42, y1: -24 }); c.restore(); }
    cel(c, circ(X, Y, 15), B, { metal: true, sh: 2.6, y0: Y - 15, y1: Y + 15 }); glow(c, X, Y, 24, G, 0.85); c.fillStyle = mix(G, '#fff2c8', 0.4); c.fill(circ(X, Y, 8)); line(c, circ(X, Y, 8), INK, 1.8);
    line(c, new Path2D(`M${X - 30} ${Y - 18} A35 35 0 0 1 ${X + 4} ${Y - 34}`), rgba('#ffffff', 0.55), 2.4);
  });
  const l = limbs({ a: T, b: I, hand: B, aw: 15, al: 21, lw: 18, ll: 27, boot: B });
  return humanoid('b0', 140, { hip: 60, torso: 48, shX: 19, shY: 41, arm: 21, leg: 27, hipX: 8, headY: -49 }, { torso, head, ...l }, { shield }, [{ n: 'weapon', p: 'torso', x: 26, y: -16, part: 'shield', z: 60 }]);
}

// 2 — Tamburante, il Direttore di Tempeste: frac, chioma di cumulonembo, cinque tamburi e un maglio da tuono.
function tamburante(): RigDef {
  const V = '#4d4688', Y = '#ffe04a', W = '#efe9ff', R = '#c2486f';
  const torso = P(84, 88, 42, 62, (c) => {
    cel(c, blob([[-11, 4], [-15, -20], [-17, -40], [0, -47], [17, -40], [15, -20], [11, 4], [19, 22], [6, 14], [-5, 16], [-20, 24]], 0.8), V, { sh: 5, y0: -48, y1: 24 });
    cel(c, poly([[-3, -43], [11, -43], [7, -10], [2, -4], [-1, -12]]), W, { sh: 2, lw: 1.8 }); cel(c, poly([[4, -40], [-3, -45], [-3, -35]]), R, { lw: 1.6, sh: 1 }); cel(c, poly([[4, -40], [11, -45], [11, -35]]), R, { lw: 1.6, sh: 1 });
    neon(c, new Path2D('M-13 -36 L-8 -20 L-12 -18 L-7 -2'), Y, 1.6, 4);
  });
  const head = P(98, 86, 50, 66, (c) => {
    for (const [x, y, r] of [[-22, -26, 14], [-8, -42, 17], [12, -44, 15], [25, -30, 12], [-30, -12, 10], [-16, -14, 13]] as const) cel(c, circ(x, y, r, r * 0.9), W, { sh: 4.5, dark: '#8f84c8', y0: y - r, y1: y + r });
    cel(c, blob([[-9, -25], [3, -29], [14, -24], [15, -10], [6, 2], [-4, 0], [-10, -10]]), '#d9a0a8', { sh: 3, y0: -30, y1: 3 });
    cel(c, blob([[-12, -26], [4, -31], [18, -26], [14, -21], [-8, -21]]), W, { sh: 2, dark: '#8f84c8' });
    eyes(c, [[4, -15], [11, -15]], Y, 2.3); line(c, new Path2D('M1 -20 L7 -17.6 M14 -20 L10 -17.8'), INK, 2.2); cel(c, blob([[-1, -8], [8, -11], [19, -9], [13, -4], [8, -6], [2, -3]]), W, { lw: 1.6, sh: 1.2, dark: '#8f84c8' });
  });
  const drum = P(56, 56, 28, 28, (c) => { cel(c, circ(0, 0, 23), R, { sh: 5, y0: -23, y1: 23 }); cel(c, circ(0, 0, 17), '#fff0d8', { sh: 3 }); for (let i = 0; i < 3; i++) { c.save(); c.rotate((i / 3) * TAU); c.fillStyle = V; c.fill(blob([[0, 0], [5, -6], [2, -13], [-4, -9]])); c.restore(); } for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.fillStyle = Y; c.fill(circ(Math.cos(a) * 20, Math.sin(a) * 20, 1.7)); } });
  // il maglio da timpano: un martello da tuono, con la testa fasciata e un fulmine inciso
  const mallet = P(76, 48, 8, 24, (c) => { cel(c, rr(-6, -3, 48, 6, 3), dk(R, 0.35), { lw: 1.8, sh: 1.2 }); for (let x = 2; x < 36; x += 7) line(c, new Path2D(`M${x} -3 L${x + 4} 3`), rgba(INK, 0.5), 1.2); cel(c, rr(38, -19, 30, 38, 11), W, { sh: 5, dark: '#8f84c8', y0: -19, y1: 19, lw: 2.4 }); cel(c, rr(36, -6, 34, 12, 3), Y, { metal: true, lw: 1.8, sh: 1.4, y0: -6, y1: 6 }); neon(c, new Path2D('M55 -16 L49 -2 L56 -2 L50 14'), Y, 1.6, 5); });
  const baton = P(64, 20, 8, 10, (c) => { cel(c, rr(-6, -2, 46, 4, 2), W, { lw: 1.7, sh: 1 }); cel(c, circ(43, 0, 6), Y, { sh: 1.8 }); glow(c, 43, 0, 9, Y, 0.8); });
  const l = limbs({ a: V, b: dk(V, 0.2), hand: W, aw: 11, al: 21, lw: 12, ll: 27, boot: INK });
  const db: Bone[] = []; for (let i = 0; i < 5; i++) { const a = -2.75 + i * 0.6; db.push({ n: 'drum' + i, p: 'torso', x: Math.cos(a) * 66, y: -34 + Math.sin(a) * 60, part: 'drum', z: 1 }); }
  return humanoid('b1', 138, { hip: 60, torso: 44, shX: 14, shY: 36, arm: 21, leg: 27, hipX: 5, headY: -45 }, { torso, head, ...l }, { drum, baton, mallet }, [...db, { n: 'weapon', p: 'armN2', x: 0, y: 25, part: 'mallet', z: 52 }, { n: 'weapon2', p: 'armF2', x: 0, y: 25, part: 'baton', z: 8 }]);
}

// 3 — Orogante, la Montagna Sveglia: con un bosco, una casetta e la lava nelle crepe.
function orogante(): RigDef {
  const R = '#a5502f', D = '#6a3040', G = '#ffb03a', M = '#7d8b3a';
  const crack = (c: Ctx, d: string) => neon(c, new Path2D(d), G, 2.2, 6);
  const rock = (c: Ctx, pts: [number, number][], col = R, y0 = -40, y1 = 40) => { cel(c, poly(pts), col, { sh: 7, y0, y1, lw: 3.2 }); };
  const torso = P(220, 210, 112, 158, (c) => {
    // bosco e casetta sulla schiena
    const pine = (x: number, y: number, k: number) => { cel(c, rr(x - 2 * k, y - 4, 4 * k, 9, 1), '#5a3626', { lw: 1.6, sh: 1 }); for (let i = 0; i < 3; i++) cel(c, poly([[x - (13 - i * 3) * k, y - 2 - i * 9 * k], [x, y - (18 + i * 9) * k], [x + (13 - i * 3) * k, y - 2 - i * 9 * k]]), M, { lw: 2, sh: 3, y0: y - 40, y1: y }); };
    pine(-66, -84, 1.1); pine(-40, -106, 1.3); pine(22, -112, 0.9);
    cel(c, rr(-20, -126, 24, 20, 2), '#f0dcb8', { sh: 3, lw: 2 }); cel(c, poly([[-25, -124], [-8, -140], [9, -124]]), '#c23f3a', { sh: 3, lw: 2 }); c.fillStyle = G; c.fill(rr(-12, -119, 7, 7, 1));
    rock(c, [[-40, 26], [-66, -14], [-86, -58], [-62, -92], [-14, -110], [38, -104], [74, -74], [72, -28], [44, 24]], R, -112, 28);
    cel(c, poly([[-84, -60], [-62, -92], [-14, -110], [38, -104], [66, -82], [40, -88], [28, -74], [2, -92], [-22, -78], [-40, -84], [-58, -58]]), M, { sh: 4, lw: 2.6 });
    rock(c, [[-8, -52], [30, -62], [58, -44], [46, -12], [8, -8]], mix(R, '#ffd0a0', 0.18), -62, -6);
    crack(c, 'M20 -58 L14 -40 L28 -28 L18 -10 L26 8'); crack(c, 'M-56 -54 L-38 -38 L-46 -18 L-30 0');
  });
  const head = P(96, 84, 40, 58, (c) => { rock(c, [[-26, 4], [-30, -22], [-10, -44], [24, -42], [42, -20], [36, 6], [12, 16], [-12, 14]], mix(R, '#ffd0a0', 0.1), -44, 16); cel(c, poly([[-20, -30], [-10, -46], [24, -44], [38, -28], [18, -32]]), M, { sh: 2.4 }); cel(c, poly([[-4, -22], [38, -26], [40, -14], [-2, -12]]), D, { sh: 2.4 }); eyes(c, [[12, -13], [30, -14]], G, 4); c.fillStyle = INK; c.fill(poly([[0, 2], [34, -2], [28, 9], [6, 11]])); c.fillStyle = G; c.fill(poly([[4, 4], [10, 1], [12, 6]])); c.fill(poly([[20, 2], [28, 0], [25, 6]])); });
  const arm1 = (k: string) => P(80, 90, 40, 22, (c) => { rock(c, [[-24, -10], [2, -18], [27, -6], [24, 26], [16, 52], [-14, 52], [-26, 22]], k, -18, 54); cel(c, poly([[-26, -4], [2, -19], [28, -4], [14, 2], [2, -4], [-12, 4]]), M, { sh: 2.6 }); });
  const arm2 = (k: string, lava: boolean) => P(112, 124, 56, 18, (c) => { rock(c, [[-18, -8], [18, -8], [28, 24], [30, 50], [-28, 50], [-26, 22]], k, -10, 52); rock(c, [[-36, 48], [-10, 40], [30, 44], [42, 66], [32, 92], [-4, 98], [-36, 88], [-44, 66]], mix(k, '#ffd0a0', 0.14), 40, 98); line(c, new Path2D('M-14 94 L-12 74 M8 96 L8 74 M28 90 L26 72'), INK, 3); if (lava) crack(c, 'M-6 4 L4 20 L-8 34 L2 48'); });
  const leg1 = (k: string) => P(66, 60, 33, 16, (c) => rock(c, [[-22, -10], [20, -10], [24, 14], [16, 34], [-18, 34], [-24, 12]], k, -10, 34));
  const leg2 = (k: string) => P(80, 60, 34, 12, (c) => { rock(c, [[-18, -6], [18, -6], [22, 18], [38, 34], [-26, 34], [-24, 14]], k, -6, 36); cel(c, poly([[-22, 14], [22, 16], [28, 24], [-24, 24]]), M, { sh: 2 }); });
  return humanoid('b2', 215, { hip: 62, torso: 90, shX: 62, shY: 66, arm: 46, leg: 28, hipX: 26, headX: 36, headY: -84 }, { torso, head, arm1: arm1(R), arm2: arm2(R, true), farm1: arm1(fade(R)), farm2: arm2(fade(R), false), leg1: leg1(R), leg2: leg2(D), fleg1: leg1(fade(R)), fleg2: leg2(fade(D)) });
}

// 4 — Madama Volterra: un'inventrice dentro una campana volante di rame e vetro.
function volterra(): RigDef {
  const C = '#3f9a86', B = '#d79a3c', G = '#8ff5ff', K = '#5b3a4e';
  const torso = P(130, 140, 65, 112, (c) => {
    // cabina di vetro
    const dome = blob([[-34, -44], [-30, -78], [0, -98], [30, -78], [34, -44]]); c.fillStyle = '#20314a'; c.fill(dome);
    // busto dell'inventrice
    cel(c, blob([[-15, -44], [-11, -58], [0, -61], [12, -58], [16, -44]]), '#7b3f63', { sh: 2.4 });
    cel(c, circ(-6, -80, 8.6, 8), '#f4f0ff', { sh: 2.4 }); cel(c, blob([[-8, -78], [0, -84], [10, -78], [10, -67], [3, -60], [-6, -64]]), '#c98768', { sh: 2.4 }); cel(c, blob([[-10, -76], [-4, -85], [8, -84], [12, -78], [2, -78], [-6, -70]]), '#f4f0ff', { sh: 1.8 });
    for (const x of [1, 9]) { cel(c, circ(x, -73, 4.4), B, { lw: 1.6, sh: 1 }); c.fillStyle = G; c.fill(circ(x, -73, 2.6)); } line(c, new Path2D('M3 -64 Q6 -62.6 9 -65'), INK, 1.4);
    c.fillStyle = 'rgba(160,240,255,.16)'; c.fill(dome); line(c, dome, INK, 3); line(c, blob([[-31, -44], [-27, -76], [0, -94], [27, -76], [31, -44]]), 'rgba(200,250,255,.55)', 1.4); shine(c, -17, -74, 4, 13, 0.5, 0.5);
    // scafo
    cel(c, blob([[-38, -46], [38, -46], [46, -26], [40, 2], [20, 18], [-20, 18], [-40, 2], [-46, -26]]), C, { sh: 8, y0: -48, y1: 20, lw: 3, metal: true, light: '#b7f0dc' });
    cel(c, blob([[-41, -50], [41, -50], [43, -41], [-43, -41]], 0.5), B, { metal: true, sh: 2, y0: -51, y1: -40 }); for (let x = -34; x <= 34; x += 11.3) cel(c, circ(x, -45.5, 2.4), '#ffe2a0', { lw: 1.2, sh: 0.8 });
    cel(c, circ(10, -15, 17), B, { metal: true, sh: 3, y0: -32, y1: 3 }); c.fillStyle = INK; c.fill(circ(10, -15, 12)); glow(c, 10, -15, 24, G, 0.9); c.fillStyle = G; c.fill(circ(10, -15, 9)); c.fillStyle = '#fff'; c.fill(circ(7, -18, 3.4));
    line(c, new Path2D('M-32 -28 Q-22 -8 -30 6 M34 -28 Q34 -8 28 6'), rgba(INK, 0.5), 2);
  });
  const head = P(20, 24, 10, 20, (c) => { cel(c, rr(-3, -18, 6, 20, 2), B, { metal: true, sh: 1.6, y0: -18, y1: 2 }); });
  const rotor = P(156, 26, 78, 13, (c) => { cel(c, blob([[0, -3], [40, -8], [74, -3], [70, 4], [0, 4]]), C, { sh: 2.4 }); cel(c, blob([[0, 3], [-40, 8], [-74, 3], [-70, -4], [0, -4]]), C, { sh: 2.4 }); cel(c, circ(0, 0, 7), B, { sh: 2 }); });
  const cannon = (dim: boolean) => P(56, 66, 28, 10, (c) => { const f = (s: string) => (dim ? fade(s) : s); cel(c, rr(-10, -6, 20, 28, 6), f(C), { sh: 3, metal: true, y0: -6, y1: 22 }); cel(c, poly([[-14, 20], [14, 20], [19, 40], [-19, 40]]), f(B), { sh: 3, metal: true, y0: 18, y1: 42 }); c.fillStyle = INK; c.fill(circ(0, 40, 16, 6)); if (!dim) glow(c, 0, 42, 18, G, 0.9); c.fillStyle = f(G); c.fill(circ(0, 41, 11, 4)); });
  const a1 = (k: string) => P(34, 46, 17, 12, (c) => { cel(c, limb(24, 13, 11), k, { sh: 3 }); cel(c, circ(0, 0, 9), dk(k, 0.15), { sh: 2.4 }); });
  const leg = P(40, 44, 20, 8, (c) => { cel(c, rr(-8, -4, 16, 16, 4), K, { sh: 2 }); cel(c, poly([[-9, 11], [9, 11], [14, 27], [-14, 27]]), B, { sh: 3, metal: true, y0: 10, y1: 28 }); });
  const nil = P(4, 4, 2, 2, () => {});
  return humanoid('b3', 150, { hip: 46, torso: 96, shX: 40, shY: 26, arm: 24, leg: 1, hipX: 20, headX: 0, headY: -97 }, { torso, head, arm1: a1(B), arm2: cannon(false), farm1: a1(fade(B)), farm2: cannon(true), leg1: leg, leg2: nil }, { rotor }, [{ n: 'rotor', p: 'head', x: 0, y: -17, part: 'rotor', z: 41 }]);
}

// 5 — Origamo: un mago interamente piegato nella carta.
function origamo(): RigDef {
  const W = '#fbf3e2', B = '#2c4a9c', V = '#e0452f', SH = '#b9a9c9';
  const fold = (c: Ctx, pts: [number, number][], col: string, sh = 3) => cel(c, poly(pts), col, { sh, lw: 2, dark: col === W ? SH : undefined, light: '#ffffff' });
  const torso = P(124, 150, 62, 70, (c) => {
    fold(c, [[-14, -48], [0, 4], [-54, 72], [-42, 20]], B); fold(c, [[14, -48], [0, 4], [52, 72], [42, 20]], B);
    fold(c, [[-14, -46], [-34, 62], [-4, 76], [2, -8]], W, 5); fold(c, [[14, -46], [36, 58], [-4, 76], [2, -8]], mix(W, '#c9b8d8', 0.35), 5);
    fold(c, [[-24, -52], [0, -58], [2, -8]], W); fold(c, [[24, -52], [0, -58], [2, -8]], mix(W, '#c9b8d8', 0.3));
    fold(c, [[-8, -8], [10, -10], [6, 8], [-4, 8]], V, 2);
    c.save(); c.globalAlpha = 0.75; for (const [x, y, r] of [[-20, 40, 7], [16, 44, 9], [-14, 18, 4]] as const) line(c, circ(x, y, r), B, 1.3); line(c, new Path2D('M-28 54 Q-12 44 0 56 M8 28 Q18 22 24 34'), B, 1.3); c.restore();
  });
  const head = P(104, 92, 46, 70, (c) => {
    // copricapo a gru
    fold(c, [[-34, -34], [-4, -52], [2, -26]], W); fold(c, [[36, -44], [-4, -52], [2, -26]], mix(W, '#c9b8d8', 0.3)); fold(c, [[36, -44], [54, -32], [30, -36]], V, 1.5); fold(c, [[-34, -34], [-42, -60], [-20, -42]], B, 2);
    fold(c, [[-14, -28], [4, -34], [20, -28], [16, -8], [4, 4], [-10, -6]], W, 4); fold(c, [[4, -34], [20, -28], [16, -8], [4, 4]], mix(W, '#c9b8d8', 0.25), 2);
    c.fillStyle = INK; c.fill(poly([[-4, -19], [3, -15], [-3, -13]])); c.fill(poly([[17, -20], [8, -15], [15, -13]])); glow(c, 0, -15.6, 6, V, 0.8); glow(c, 13, -15.6, 6, V, 0.8);
    c.fillStyle = V; c.fill(rr(2.5, -28, 5, 5, 0.6));
  });
  const a1 = (k: string) => P(40, 44, 20, 10, (c) => fold(c, [[-8, -4], [9, -5], [15, 24], [0, 30], [-14, 22]], k, 3));
  const a2 = (k: string, h: string) => P(54, 60, 27, 8, (c) => { fold(c, [[-7, -4], [7, -4], [20, 28], [0, 21], [-19, 30]], k, 3); fold(c, [[-6, 22], [0, 40], [7, 22], [0, 18]], h, 2); });
  const page = P(34, 26, 17, 13, (c) => { fold(c, [[-14, -8], [0, -4], [0, 10], [-14, 6]], W, 1.4); fold(c, [[14, -8], [0, -4], [0, 10], [14, 6]], mix(W, '#c9b8d8', 0.3), 1.4); line(c, new Path2D('M-11 -3 L-3 0 M-11 1 L-3 4 M3 0 L11 -3 M3 4 L11 1'), B, 1); });
  const pg: Bone[] = []; for (let i = 0; i < 4; i++) pg.push({ n: 'page' + i, p: 'torso', x: 0, y: -20, part: 'page', z: i % 2 ? 70 : 2 });
  return humanoid('b4', 150, { hip: 84, torso: 56, shX: 17, shY: 46, arm: 24, leg: 1, hipX: 1, headY: -56 }, { torso, head, arm1: a1(W), arm2: a2(W, V), farm1: a1(fade(B)), farm2: a2(fade(B), fade(V)) }, { page }, pg);
}

// 6 — Nastria, la Funambola: losanghe, sonagli e nastri.
function nastria(): RigDef {
  const M = '#d93a8c', T = '#19b3a6', K = '#2a1440', W = '#fff1dc', Y = '#ffd23f';
  const diamonds = (c: Ctx, p: Path2D, a: string, b: string, y0: number, y1: number) => { cel(c, p, a, { sh: 3, y0, y1 }); c.save(); c.clip(p); c.fillStyle = b; for (let y = y0 - 10; y < y1 + 10; y += 13) for (let x = -40; x < 40; x += 9) { const o = (Math.round((y - y0) / 13) % 2) * 4.5; c.globalAlpha = 0.85; c.fill(poly([[x + o, y - 6.5], [x + o + 4.5, y], [x + o, y + 6.5], [x + o - 4.5, y]])); } c.restore(); line(c, p, INK, 2.2); };
  const torso = P(64, 66, 32, 48, (c) => { diamonds(c, blob([[-9, 4], [-8, -12], [-12, -30], [0, -36], [13, -30], [9, -12], [10, 4]]), M, T, -36, 6);
    for (let i = 0; i < 7; i++) { const a = 0.25 + i * 0.44; const x = Math.cos(a) * 15, y = -33 + Math.sin(a) * 9; cel(c, poly([[x * 0.4, -34], [x - 4, y], [x, y + 6], [x + 4, y]]), i % 2 ? Y : W, { lw: 1.5, sh: 1 }); cel(c, circ(x, y + 7, 2), Y, { lw: 1.1, sh: 0.6 }); }
    cel(c, poly([[-12, 0], [12, 0], [18, 11], [7, 7], [0, 14], [-7, 7], [-17, 12]]), K, { sh: 2, rim: Y }); });
  const head = P(92, 80, 46, 58, (c) => {
    // cappello a tre punte
    const horn = (d: string, col: string, bx: number, by: number) => { cel(c, new Path2D(d), col, { sh: 3 }); cel(c, circ(bx, by, 3.8), Y, { sh: 1.2, lw: 1.6 }); };
    horn('M-8 -24 Q-30 -48 -38 -20 Q-26 -30 -12 -12 Z', T, -38, -17); horn('M10 -24 Q30 -50 40 -22 Q28 -30 14 -14 Z', M, 40, -19); horn('M-7 -23 Q-2 -52 -10 -52 Q10 -50 10 -22 Z', K, -11, -52);
    cel(c, blob([[-10, -22], [2, -27], [12, -21], [12, -8], [4, 2], [-5, -1], [-11, -10]]), W, { sh: 2.6, dark: '#c89ab0' });
    cel(c, blob([[-8, -19], [2, -17], [14, -20], [13, -11], [4, -11], [-7, -9]]), K, { lw: 1.6, sh: 1.4 }); eyes(c, [[-1, -14.5], [8, -14.8]], Y, 2); c.fillStyle = M; c.fill(circ(1, -6.6, 1.8)); line(c, new Path2D('M2 -4 Q7 -1.6 10 -5.6'), '#b01f5a', 1.8);
  });
  const l = limbs({ a: M, b: T, hand: W, aw: 9.5, al: 18, lw: 12, ll: 23, boot: K, cuff: (c, d) => cel(c, poly([[-7, 13], [7, 13], [9, 18], [0, 16], [-9, 18]]), d ? fade(Y) : Y, { lw: 1.4, sh: 1 }) });
  const ring = P(60, 60, 30, 30, (c) => { const r = new Path2D(); r.arc(0, 0, 24, 0, TAU); line(c, r, INK, 8); line(c, r, Y, 4.6); line(c, r, '#fff3b8', 1.4); });
  return humanoid('b5', 112, { hip: 50, torso: 34, shX: 11, shY: 28, arm: 18, leg: 23, hipX: 5, headY: -34 }, { torso, head, ...l }, { ring }, [{ n: 'weapon', p: 'armN2', x: 0, y: 24, part: 'ring', z: 52 }]);
}

// 7 — Cometa, Figlia del Cielo: un corpo di notte stellata con la coda di fuoco per capelli.
function cometa(): RigDef {
  const N = '#2b3fa8', C = '#ff7f6a', L = '#ffe9b0', R = rng(7);
  const stars = (c: Ctx, p: Path2D, n: number, w: number, y0: number, y1: number) => { c.save(); c.clip(p); for (let i = 0; i < n; i++) { const x = (R() - 0.5) * w, y = y0 + R() * (y1 - y0), r = 0.4 + R() * 1.1; c.fillStyle = R() < 0.3 ? L : '#ffffff'; c.fill(circ(x, y, r)); } c.restore(); };
  const skin = (c: Ctx, p: Path2D, n: number, w: number, y0: number, y1: number, dim = false) => { cel(c, p, dim ? fade(N) : N, { sh: 3, light: '#8fb4ff', rim: '#bfe0ff', y0, y1 }); stars(c, p, n, w, y0, y1); };
  const torso = P(80, 96, 40, 52, (c) => {
    skin(c, blob([[-9, 6], [-9, -12], [-14, -32], [0, -39], [15, -32], [10, -12], [11, 6]]), 26, 30, -38, 6);
    cel(c, blob([[-13, -34], [2, -20], [15, -33], [10, -16], [2, -12], [-8, -17]]), C, { sh: 2.4 }); glow(c, 2, -19, 16, L, 1); c.fillStyle = '#fff'; c.fill(poly([[2, -28], [4, -21], [11, -19], [4, -17], [2, -10], [0, -17], [-7, -19], [0, -21]]));
    cel(c, blob([[-11, 1], [12, 0], [22, 18], [14, 38], [4, 24], [-4, 40], [-12, 22], [-24, 30], [-18, 12]], 0.8), C, { sh: 4, light: L, y0: 0, y1: 40 });
  });
  const head = P(130, 96, 96, 62, (c) => {
    for (const [d, col] of [['M4 -30 Q-30 -52 -88 -38 Q-60 -34 -52 -26 Q-78 -22 -84 -8 Q-50 -16 -40 -8 Q-56 0 -56 12 Q-30 0 -10 2 Z', C], ['M4 -27 Q-24 -42 -64 -34 Q-44 -30 -36 -22 Q-54 -18 -56 -8 Q-30 -14 -10 -2 Z', '#ffb45e'], ['M4 -24 Q-14 -34 -40 -28 Q-24 -22 -30 -14 Q-16 -14 -6 -6 Z', L]] as const) { const p = new Path2D(d); cel(c, p, col, { sh: 3, lw: col === C ? 2.4 : 0, light: '#fff3cf', y0: -44, y1: 10 }); }
    skin(c, blob([[-9, -22], [3, -28], [13, -21], [13, -8], [4, 2], [-5, -1], [-10, -10]]), 12, 24, -27, 2);
    eyes(c, [[2, -13], [10, -13]], L, 2.7); cel(c, poly([[-4, -24], [5, -36], [6, -27], [14, -30], [13, -21], [4, -22]]), L, { lw: 1.7, sh: 1.2 });
  });
  const mk = (len: number, w: number, dim: boolean, foot: boolean) => P(w * 3, len + 26, w * 1.5, 8, (c) => { const p = foot ? blob([[-w / 2, 0], [0, -w * 0.4], [w / 2, 0], [w * 0.3, len * 0.7], [1, len + 12], [-w * 0.32, len * 0.6]]) : limb(len, w, w * 0.8); skin(c, p, 8, w, 0, len, dim); if (foot) { glow(c, 1, len + 6, 12, dim ? C : L, 0.7); } });
  const hnd = (dim: boolean) => P(36, 46, 18, 8, (c) => { skin(c, limb(18, 9, 7.6), 6, 9, 0, 18, dim); cel(c, poly([[-6, 11], [6, 11], [8, 16], [-8, 16]]), dim ? fade(C) : C, { lw: 1.5, sh: 1 }); glow(c, 0, 22, 14, L, 0.9); c.fillStyle = L; c.fill(circ(0, 22, 5)); });
  return humanoid('b6', 118, { hip: 54, torso: 37, shX: 12, shY: 31, arm: 18, leg: 22, hipX: 5, headY: -37 }, { torso, head, arm1: mk(18, 10, false, false), arm2: hnd(false), farm1: mk(18, 10, true, false), farm2: hnd(true), leg1: mk(22, 13, false, false), leg2: mk(20, 10, false, true), fleg1: mk(22, 13, true, false), fleg2: mk(20, 10, true, true) });
}

// 8 — Dama Falena: ali di seta per mantello e due ventagli di lame.
function falena(): RigDef {
  const K = '#4a2350', A = '#cbb7a4', G = '#ffb649', E = '#8c2f5c', W = '#fbeee2';
  const wing = (dim: boolean) => P(150, 176, 128, 70, (c) => {
    const f = (s: string) => (dim ? fade(s) : s);
    cel(c, blob([[4, 0], [-30, -40], [-84, -62], [-122, -56], [-112, -30], [-122, -10], [-100, 0], [-104, 16], [-60, 20], [-20, 16]], 0.8), f(A), { sh: 7, y0: -62, y1: 24, lw: 2.8 });
    cel(c, blob([[2, 6], [-40, 14], [-76, 34], [-80, 62], [-62, 66], [-58, 92], [-36, 78], [-16, 48]], 0.8), f(mix(A, E, 0.3)), { sh: 6, y0: 6, y1: 92, lw: 2.8 });
    for (const [x, y, r] of [[-82, -30, 15], [-50, 46, 12]] as const) { cel(c, circ(x, y, r), f(E), { sh: 2.4, lw: 2 }); c.fillStyle = f(G); c.fill(circ(x, y, r * 0.62)); c.fillStyle = INK; c.fill(circ(x, y, r * 0.34)); c.fillStyle = '#fff'; c.fill(circ(x - r * 0.12, y - r * 0.14, r * 0.12)); }
    line(c, new Path2D('M0 0 Q-40 -30 -112 -50 M0 2 Q-50 -10 -110 -12 M-2 8 Q-40 26 -66 60 M-4 10 Q-26 40 -38 74'), rgba(dim ? '#1a0d28' : K, 0.55), 1.6);
  });
  const torso = P(80, 118, 40, 54, (c) => {
    cel(c, blob([[-9, 0], [9, 0], [20, 30], [24, 58], [6, 50], [-4, 60], [-22, 56], [-18, 28]], 0.8), K, { sh: 5, rim: G, y0: 0, y1: 58 }); line(c, new Path2D('M2 4 L6 46 M-5 4 L-10 50'), rgba(G, 0.7), 1.2);
    cel(c, blob([[-9, 4], [-8, -12], [-12, -30], [0, -35], [13, -30], [9, -12], [10, 4]]), E, { sh: 3, y0: -36, y1: 5 }); cel(c, rr(-10, -5, 21, 9, 2), G, { sh: 1.6, lw: 1.8 });
    for (let i = 0; i < 9; i++) { const a = -0.1 + i * 0.41; cel(c, circ(Math.cos(a) * 14, -33 + Math.sin(a) * 6, 6), W, { lw: 1.5, sh: 1.8, dark: '#b497a8' }); }
  });
  const head = P(90, 84, 42, 66, (c) => {
    for (const [d, x, y] of [['M2 -26 Q6 -50 26 -56', 26, -56], ['M-3 -26 Q-10 -50 -28 -52', -28, -52]] as const) { line(c, new Path2D(d), INK, 5); line(c, new Path2D(d), A, 2.4); for (let i = 0; i < 5; i++) { const t = 0.4 + i * 0.14; line(c, new Path2D(`M${x * t * 0.8} ${-26 + (y + 26) * t} l${x > 0 ? 6 : -6} 4`), A, 1.6); } }
    cel(c, blob([[-14, 0], [-15, -18], [-4, -31], [9, -29], [15, -16], [10, -6], [-2, 6]]), INK, { sh: 3, light: '#6a4a86', rim: '#7a5a96' });
    cel(c, blob([[-5, -21], [5, -25], [13, -19], [12, -7], [5, 2], [-3, -5]]), W, { sh: 2.4, dark: '#b497a8' }); eyes(c, [[3, -12.5], [10, -12.5]], G, 2.2); line(c, new Path2D('M-1 -15 L5 -13.4 M13.4 -15.6 L8.6 -13.4'), INK, 1.8); c.fillStyle = '#b3203f'; c.fill(circ(7, -4.4, 2, 1.3));
  });
  const fan = P(76, 76, 14, 38, (c) => { for (let i = 0; i < 7; i++) { c.save(); c.rotate(-0.95 + i * 0.317); cel(c, poly([[0, -2.5], [44, -7], [56, 0], [44, 7], [0, 2.5]]), i % 2 ? E : W, { lw: 1.6, sh: 1.8, dark: i % 2 ? undefined : '#b497a8' }); c.restore(); } cel(c, circ(0, 0, 5), G, { sh: 1.6 }); });
  const l = limbs({ a: E, b: K, hand: W, aw: 9, al: 18, lw: 11, ll: 24, boot: INK });
  return humanoid('b7', 118, { hip: 52, torso: 34, shX: 11, shY: 28, arm: 18, leg: 24, hipX: 5, headY: -35 }, { torso, head, ...l }, { fan, wing: wing(false), wingF: wing(true) }, [{ n: 'wingF', p: 'torso', x: 4, y: -24, part: 'wingF', z: 1 }, { n: 'wingN', p: 'torso', x: -6, y: -24, part: 'wing', z: 3 }, { n: 'weapon', p: 'armN2', x: 0, y: 23, part: 'fan', z: 52 }, { n: 'weapon2', p: 'armF2', x: 0, y: 23, part: 'fan', z: 5 }]);
}

// 9 — Capitan Morsa: un palombaro con una chela da gru al posto del braccio.
function morsa(): RigDef {
  const O = '#d9702e', S2 = '#e7d3ae', I = '#9fe6ff', K = '#3b4a6b';
  const torso = P(112, 104, 56, 82, (c) => {
    cel(c, blob([[-24, 12], [-34, -16], [-32, -48], [0, -62], [33, -48], [35, -16], [24, 12]]), S2, { sh: 8, y0: -62, y1: 14, lw: 3 });
    cel(c, blob([[-30, -50], [0, -62], [31, -50], [28, -34], [0, -26], [-27, -34]]), O, { sh: 4, metal: true, light: '#ffc48a', y0: -62, y1: -26 }); for (let i = 0; i < 6; i++) cel(c, circ(-22 + i * 9, -39 + Math.abs(i - 2.5) * -1.6, 2.6), '#ffe0b0', { lw: 1.3, sh: 0.8 });
    cel(c, blob([[-30, -6], [0, -1], [31, -6], [29, 6], [0, 11], [-28, 6]]), K, { sh: 2.4 }); cel(c, rr(-7, -6, 17, 15, 3), O, { metal: true, sh: 2, y0: -6, y1: 9 }); line(c, new Path2D('M-20 -28 L-24 -10 M22 -26 L25 -12'), rgba(INK, 0.45), 2);
    cel(c, rr(-48, -46, 18, 44, 8), K, { sh: 4, metal: true, light: '#8fa8d0', y0: -46, y1: 0 });
  });
  const head = P(80, 82, 38, 62, (c) => {
    cel(c, circ(2, -22, 25), O, { sh: 7, metal: true, light: '#ffc48a', y0: -48, y1: 4, lw: 3 }); cel(c, circ(-19, -22, 6, 9), K, { sh: 2 });
    cel(c, circ(10, -22, 17), S2, { sh: 2.6 }); c.fillStyle = '#16243f'; c.fill(circ(11, -22, 13)); c.save(); c.clip(circ(11, -22, 13)); cel(c, blob([[0, -27], [12, -31], [22, -26], [22, -14], [10, -10], [0, -16]]), '#c08a70', { sh: 2 }); c.fillStyle = '#fff'; c.fill(circ(10, -23, 2.4)); c.fill(circ(18, -23, 2.4)); c.fillStyle = INK; c.fill(circ(11, -23, 1.2)); c.fill(circ(19, -23, 1.2)); line(c, new Path2D('M6 -28 L12 -26 M22 -28 L17 -26'), '#f2f6ff', 3); c.restore();
    cel(c, blob([[-2, -16], [10, -19], [26, -16], [27, 2], [16, 14], [8, 9], [2, 15], [-4, 2]]), '#f2f6ff', { sh: 4, dark: '#8fa8d0' }); line(c, new Path2D('M8 -8 Q9 2 6 8 M16 -8 Q17 2 16 9'), '#9fb2d6', 1.6); shine(c, -6, -38, 7, 3, 0.6);
  });
  const claw = P(110, 130, 50, 14, (c) => {
    cel(c, rr(-13, -8, 26, 40, 6), K, { sh: 4, metal: true, light: '#8fa8d0', y0: -8, y1: 32 }); for (const y of [0, 10, 20]) line(c, new Path2D(`M-12 ${y} H12`), O, 3);
    cel(c, circ(0, 38, 17), O, { sh: 4, metal: true, light: '#ffc48a', y0: 22, y1: 54 }); c.fillStyle = INK; c.fill(circ(0, 38, 7)); glow(c, 0, 38, 14, I, 0.9); c.fillStyle = I; c.fill(circ(0, 38, 4.4));
    cel(c, blob([[-15, 44], [-32, 62], [-34, 88], [-14, 108], [-20, 86], [-12, 72], [-2, 54]], 0.9), O, { sh: 4, y0: 44, y1: 108 }); cel(c, blob([[15, 44], [34, 60], [38, 86], [18, 108], [22, 86], [14, 72], [2, 54]], 0.9), O, { sh: 4, y0: 44, y1: 108 });
    for (let i = 0; i < 3; i++) { cel(c, poly([[-18 + i * 1, 74 + i * 10], [-8, 78 + i * 9], [-17, 82 + i * 9]]), S2, { lw: 1.4, sh: 0.8 }); cel(c, poly([[19, 74 + i * 10], [10, 78 + i * 9], [19, 82 + i * 9]]), S2, { lw: 1.4, sh: 0.8 }); }
  });
  const l = limbs({ a: S2, b: S2, hand: K, aw: 18, al: 20, lw: 22, ll: 21, boot: K });
  const a1 = P(50, 52, 25, 16, (c) => { cel(c, limb(24, 24, 20), K, { sh: 4, metal: true, light: '#8fa8d0' }); cel(c, circ(0, 0, 14), O, { sh: 3, metal: true, y0: -14, y1: 14 }); });
  return humanoid('b8', 142, { hip: 50, torso: 58, shX: 30, shY: 42, arm: 22, leg: 21, hipX: 12, headY: -56, headX: 2 }, { torso, head, ...l, arm1: a1, arm2: claw });
}

// 10 — Clessidra, la Custode del Tempo: clessidra per busto, lancette per lame.
function clessidra(): RigDef {
  const T = '#1fa59b', N = '#e6b45c', D = '#7a4a2a', G = '#7ff0e6', SA = '#ffd98a';
  const torso = P(120, 162, 60, 72, (c) => {
    cel(c, blob([[-15, -2], [15, -2], [32, 36], [44, 78], [22, 72], [10, 84], [-8, 74], [-24, 84], [-44, 76], [-30, 34]], 0.8), T, { sh: 7, y0: 0, y1: 84, lw: 2.8 }); line(c, new Path2D('M-6 6 Q-14 40 -22 74 M6 6 Q12 40 14 74'), rgba(N, 0.8), 1.8); for (let i = 0; i < 5; i++) cel(c, poly([[-32 + i * 15, 62], [-27 + i * 15, 54], [-22 + i * 15, 62], [-27 + i * 15, 70]]), N, { lw: 1.4, sh: 1 });
    // clessidra di vetro
    const g = new Path2D('M-18 -54 Q-20 -36 -4 -28 Q-20 -20 -18 -2 L18 -2 Q20 -20 4 -28 Q20 -36 18 -54 Z'); c.fillStyle = '#123c46'; c.fill(g); c.save(); c.clip(g); glow(c, 0, -28, 40, G, 0.5); c.fillStyle = SA; c.fill(new Path2D('M-20 -42 Q0 -38 20 -42 L6 -29 L-6 -29 Z')); c.fillRect(-1.2, -30, 2.4, 28); c.fill(new Path2D('M-20 0 L-16 -8 Q0 -20 16 -8 L20 0 Z')); c.restore(); line(c, g, INK, 3); line(c, new Path2D('M-14 -50 Q-15 -38 -4 -31'), 'rgba(230,255,255,.8)', 2);
    cel(c, rr(-23, -61, 46, 9, 3), N, { metal: true, sh: 2, y0: -61, y1: -52 }); cel(c, rr(-21, -6, 42, 9, 3), N, { metal: true, sh: 2, y0: -6, y1: 3 });
  });
  const head = P(94, 92, 47, 70, (c) => {
    // meridiana dietro il capo
    cel(c, circ(0, -28, 32), N, { metal: true, sh: 4, y0: -60, y1: 4, lw: 2.8 }); cel(c, circ(0, -28, 25), '#17505a', { sh: 3 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(c, new Path2D(`M${Math.cos(a) * 20} ${-28 + Math.sin(a) * 20} L${Math.cos(a) * 24} ${-28 + Math.sin(a) * 24}`), SA, i % 3 ? 1.4 : 3); }
    cel(c, blob([[-12, 2], [-14, -20], [-2, -34], [11, -31], [15, -16], [11, 0], [0, 5]]), T, { sh: 3 }); cel(c, blob([[-5, -22], [5, -26], [12, -20], [12, -8], [5, 0], [-3, -6]]), D, { sh: 2.4 }); eyes(c, [[3, -14], [9.6, -14]], G, 2.3); cel(c, poly([[-6, -25], [5, -33], [14, -24], [5, -27]]), N, { lw: 1.6, sh: 1 }); line(c, new Path2D('M4 -5 L9 -5.6'), INK, 1.5);
  });
  const blade = (len: number) => P(len + 30, 28, 14, 14, (c) => { cel(c, rr(-10, -2.4, 20, 4.8, 2), D, { lw: 1.6, sh: 1 }); cel(c, poly([[8, -3], [len * 0.62, -4], [len * 0.7, -10], [len, 0], [len * 0.7, 10], [len * 0.62, 4], [8, 3]]), N, { sh: 2.2, metal: true, y0: -10, y1: 10 }); cel(c, circ(8, 0, 5), G, { sh: 1.4 }); });
  const l = limbs({ a: D, b: D, hand: D, aw: 10, al: 20, legs: false, cuff: (c, d) => { cel(c, rr(-6, 8, 12, 9, 2), d ? fade(N) : N, { lw: 1.6, sh: 1.2 }); } });
  return humanoid('b9', 160, { hip: 86, torso: 60, shX: 19, shY: 52, arm: 20, leg: 1, hipX: 1, headY: -58 }, { torso, head, ...l }, { b1: blade(84), b2: blade(58) }, [{ n: 'weapon', p: 'armN2', x: 0, y: 24, part: 'b1', z: 52 }, { n: 'weapon2', p: 'armF2', x: 0, y: 24, part: 'b2', z: 5 }]);
}

// 11 — Mawra, la Fame: un teschio-portale che ha divorato i re venuti prima.
function mawra(): RigDef {
  const B = '#efe0d2', K = '#2a1238', V = '#e24bff', R = rng(11);
  const mane = P(400, 380, 210, 200, (c) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 17; i++) { const a = Math.PI * 0.55 + (i / 16) * Math.PI * 1.35, r = (k ? 118 : 148) + R() * 22; c.save(); c.rotate(a); cel(c, blob([[60, -20], [r, -6], [r + 12, 5], [60, 20]], 0.8), k ? '#4a1f63' : K, { sh: 5, lw: 2.4 }); c.restore(); } });
  const torso = P(240, 220, 110, 150, (c) => {
    cel(c, blob([[-74, 24], [-92, -40], [-64, -106], [4, -130], [72, -112], [104, -52], [94, 18], [40, 30], [-20, 34]]), B, { sh: 13, y0: -130, y1: 34, lw: 4, dark: '#8a5f8f' });
    for (const [x, y, r] of [[4, -52, 24], [66, -56, 20]] as const) { c.fillStyle = INK; c.fill(blob([[x - r, y + 6], [x - r * 0.5, y - r], [x + r * 0.8, y - r * 0.7], [x + r, y + 8], [x, y + r]])); glow(c, x + 3, y, r * 1.5, V, 1); c.fillStyle = '#ffe3ff'; c.fill(circ(x + 4, y, r * 0.26, r * 0.42)); }
    c.fillStyle = INK; c.fill(blob([[36, -96], [44, -84], [38, -74], [30, -84]])); glow(c, 37, -85, 16, V, 0.9);
    c.fillStyle = INK; c.fill(poly([[34, -22], [42, -34], [50, -22], [42, -14]])); line(c, new Path2D('M-60 -80 L-40 -66 L-48 -44 M84 -94 L72 -84 L80 -74 M-30 -118 L-20 -100'), rgba('#5a2f6a', 0.8), 3);
    for (let i = 0; i < 9; i++) { const x = -26 + i * 14.6; cel(c, poly([[x - 7, 14], [x, 44 + (i % 2) * 10], [x + 7, 14]]), '#fff6ea', { lw: 2.2, sh: 2.6, dark: '#a887b0' }); }
    // corone dei re divorati
    for (const [x, y, k, r] of [[-54, -112, 1.1, -0.5], [6, -134, 1.4, 0], [66, -118, 1, 0.4]] as const) { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); cel(c, poly([[-16, 6], [-19, -14], [-9, -4], [0, -20], [9, -4], [19, -14], [16, 6]]), '#e3a43a', { metal: true, sh: 2.4, y0: -18, y1: 6 }); c.fillStyle = V; c.fill(circ(0, 0, 2.6)); c.restore(); }
  });
  const jaw = P(200, 110, 86, 30, (c) => { glow(c, 28, 10, 70, V, 0.6); cel(c, blob([[-58, -18], [-50, 34], [10, 62], [72, 48], [98, 0], [86, -12], [66, 22], [10, 34], [-34, 16]], 0.9), B, { sh: 8, y0: -20, y1: 62, lw: 3.6, dark: '#8a5f8f' }); for (let i = 0; i < 8; i++) { const x = -26 + i * 14.6, y = 26 - Math.abs(i - 3.5) * 1.6; cel(c, poly([[x - 6, y + 6], [x, y - 22 - (i % 2) * 7], [x + 6, y + 6]]), '#fff6ea', { lw: 2, sh: 2, dark: '#a887b0' }); } });
  const hand = (dim: boolean) => P(130, 130, 62, 58, (c) => { const col = dim ? mix(B, K, 0.4) : B; for (let i = 0; i < 4; i++) { c.save(); c.translate(8 + (i - 1.5) * 4, (i - 1.5) * 20); c.rotate((i - 1.5) * 0.22); cel(c, rr(8, -8, 22, 15, 6), col, { sh: 3, dark: '#8a5f8f' }); cel(c, poly([[28, -7], [58, 0], [28, 8]]), K, { sh: 2.4 }); c.restore(); } cel(c, blob([[-34, -24], [6, -36], [22, -12], [22, 18], [2, 36], [-32, 26], [-42, 0]]), col, { sh: 7, dark: '#8a5f8f', lw: 3 }); c.fillStyle = INK; c.fill(circ(-6, 0, 11)); glow(c, -6, 0, 24, V, dim ? 0.5 : 1); c.fillStyle = '#ffe3ff'; c.fill(circ(-6, 0, 3, 5)); });
  return { id: 'b10', height: 200, parts: { mane, torso, jaw, handN: hand(false), handF: hand(true) }, bones: [
    { n: 'hips', x: 0, y: -70, z: 0 }, { n: 'mane', p: 'hips', x: -14, y: -40, part: 'mane', z: 1 }, { n: 'jaw', p: 'hips', x: 0, y: 14, part: 'jaw', z: 9 }, { n: 'torso', p: 'hips', x: 0, y: 0, part: 'torso', z: 10 }, { n: 'head', p: 'torso', x: 30, y: -60, z: 11 },
    { n: 'armF1', p: 'hips', x: 118, y: 40, part: 'handF', z: 5 }, { n: 'armN1', p: 'hips', x: -112, y: 52, part: 'handN', z: 20 }] };
}

// 12 — Zenit, l'Ultimo Sole: luce in forma di re, con le dodici corone intatte.
function zenit(): RigDef {
  const W = '#fff6e0', Y = '#ffb82e', C = '#5cc6ff', R = '#ff6a4d';
  const torso = P(116, 150, 58, 64, (c) => {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.save(); c.scale(s, 1); cel(c, blob([[4, -2], [14 + i * 7, 26 + i * 3], [13 + i * 9, 78 - i * 9], [2 + i * 7, 40]], 0.8), i % 2 ? Y : W, { sh: 4, dark: i % 2 ? undefined : '#d99a6a', y0: 0, y1: 80 }); c.restore(); }
    cel(c, blob([[-11, 6], [-11, -14], [-20, -38], [0, -48], [21, -38], [12, -14], [12, 6]]), W, { sh: 5, dark: '#d99a6a', light: '#ffffff', y0: -48, y1: 8, lw: 2.6 });
    cel(c, poly([[-20, -40], [0, -30], [21, -40], [10, -20], [0, -8], [-9, -20]]), Y, { sh: 3, metal: true, light: '#fff0b0', y0: -42, y1: -8 }); glow(c, 1, -25, 26, Y, 1); c.fillStyle = '#fff'; c.fill(circ(1, -25, 7)); line(c, circ(1, -25, 7), INK, 1.8);
    cel(c, blob([[-13, -3], [0, 0], [14, -3], [14, 6], [0, 10], [-13, 6]]), C, { sh: 2 });
  });
  const head = P(120, 120, 60, 84, (c) => {
    for (let i = 0; i < 16; i++) { c.save(); c.translate(1, -24); c.rotate((i / 16) * TAU); cel(c, i % 2 ? poly([[-4.4, -17], [0, -46], [4.4, -17]]) : blob([[-4.6, -17], [-7, -28], [1, -38], [4, -28], [4.6, -17]]), i % 2 ? Y : R, { sh: 2, lw: 2 }); c.restore(); }
    cel(c, circ(1, -24, 20), W, { sh: 4.4, dark: '#e8a85c', light: '#ffffff', y0: -44, y1: -4, lw: 2.6 });
    c.fillStyle = INK; c.fill(blob([[-6, -28], [0, -31], [4, -27], [-1, -25]])); c.fill(blob([[18, -29], [11, -31], [8, -27], [13, -25]])); line(c, new Path2D('M2 -14 Q7 -12 12 -15'), INK, 2.2); line(c, new Path2D('M6.4 -24 L5 -18 L8 -17.6'), rgba('#a05a2a', 0.8), 1.6); cel(c, circ(-10, -19, 3), R, { lw: 0, sh: 0 });
  });
  const crown = P(190, 190, 95, 95, (c) => { const r = new Path2D(); r.arc(0, 0, 74, 0, TAU); line(c, r, INK, 11); line(c, r, Y, 7); line(c, r, '#fff3c0', 2); const cols = ['#ff8a5c', '#ffe04a', '#ffb03a', '#8ff5ff', '#e0452f', '#ff5fae', '#ffe9b0', '#ffb649', '#9fe6ff', '#7ff0e6', '#e24bff', '#ffffff']; cols.forEach((k, i) => { const a = (i / 12) * TAU, x = Math.cos(a) * 74, y = Math.sin(a) * 74; cel(c, circ(x, y, 10), k, { sh: 2.6, y0: y - 10, y1: y + 10 }); glow(c, x, y, 16, k, 0.5); }); });
  const sword = P(150, 40, 20, 20, (c) => { cel(c, rr(-16, -3, 24, 6, 3), C, { sh: 1.4 }); cel(c, poly([[6, -13], [12, 0], [6, 13], [-1, 0]]), Y, { metal: true, sh: 2, y0: -13, y1: 13 }); glow(c, 64, 0, 40, Y, 0.35); cel(c, new Path2D('M12 -5 Q60 -13 120 0 Q60 13 12 5 Z'), '#fffbe8', { sh: 2.4, dark: Y }); });
  const l = limbs({ a: W, b: Y, hand: W, aw: 12, al: 21, legs: false });
  return humanoid('b11', 160, { hip: 82, torso: 48, shX: 18, shY: 38, arm: 21, leg: 1, hipX: 1, headY: -46 }, { torso, head, ...l }, { crown, sword }, [{ n: 'crown', p: 'torso', x: 0, y: -52, part: 'crown', z: 1 }, { n: 'weapon', p: 'armN2', x: 0, y: 26, part: 'sword', z: 52 }]);
}

const MAKERS = [bastiana, tamburante, orogante, volterra, origamo, nastria, cometa, falena, morsa, clessidra, mawra, zenit];
const cache = new Map<number, RigDef>();
export function bossDef(i: number): RigDef { let d = cache.get(i); if (!d) { d = MAKERS[i](); cache.set(i, d); } return d; }
export type { Part };
