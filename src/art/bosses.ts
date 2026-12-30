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

const oct = (r: number, k = 0): [number, number][] => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + TAU / 16 + k; return [Math.cos(a) * r, Math.sin(a) * r]; });
/** Un volto umano di tre quarti: incarnato, sopracciglia, occhi, bocca. Il resto lo mette ciascuno. */
function visage(c: Ctx, skin: string, o: { brow?: string; iris?: string; mouth?: string; y?: number; k?: number } = {}) {
  c.save(); c.translate(0, o.y ?? 0); c.scale(o.k ?? 1, o.k ?? 1);
  cel(c, blob([[-8, -24], [3, -28], [13, -23], [14, -12], [11.5, -3], [4, 3], [-3, 0], [-9, -10]]), skin, { sh: 2.8, y0: -28, y1: 3 });
  for (const x of [4.4, 11]) { c.fillStyle = '#fff'; c.fill(circ(x, -13.4, 2.3, 2)); c.fillStyle = o.iris ?? INK; c.fill(circ(x + 0.7, -13.3, 1.5, 1.8)); }
  line(c, new Path2D('M1.4 -17.6 L6.4 -17.2 M9.4 -17.3 L13 -18'), o.brow ?? INK, 1.7); line(c, new Path2D(o.mouth ?? 'M4.6 -4.4 Q8 -3.6 10.8 -5'), INK, 1.4); line(c, new Path2D('M9 -11.6 L10.4 -8.4 L8.4 -7.8'), rgba(INK, 0.45), 1.1);
  c.restore();
}

// 1 — Aurelia, la Sentinella d'Avorio: scudo ottagonale più grande del busto, elmo aperto, treccia, metallo riparato più volte.
function aurelia(): RigDef {
  const I = '#efe4cb', T = '#2f5563', B = '#a9713a', H = '#ffb765', L = '#7a5236';
  const torso = P(92, 96, 46, 70, (c) => {
    cel(c, blob([[-14, 2], [-15, 20], [-5, 16], [2, 22], [9, 16], [17, 20], [14, 2]], 0.6), T, { sh: 3, y0: 0, y1: 22 });
    cel(c, blob([[-15, 8], [-20, -16], [-22, -40], [0, -50], [23, -40], [21, -16], [15, 8]]), T, { sh: 5, y0: -52, y1: 10 });
    cel(c, poly([[-19, -43], [0, -50], [20, -43], [18, -20], [2, -8], [-16, -20]]), I, { sh: 5, y0: -50, y1: -8 });
    line(c, poly([[-13, -39], [1, -44], [14, -39], [12.5, -23], [2, -15], [-11, -23]]), B, 1.7); line(c, new Path2D('M1 -44 L2 -15'), rgba(B, 0.7), 1.2);
    for (const [x, y] of [[-15, -30], [15, -31], [-9, -18], [11, -18]]) cel(c, circ(x, y, 1.7), B, { lw: 1, sh: 0.6 });
    line(c, new Path2D('M-14 -34 L-9 -30 L-12 -26'), rgba(INK, 0.45), 1.1); // un graffio mai lucidato
    cel(c, blob([[-16, -5], [0, -1], [16, -5], [16, 5], [0, 9], [-16, 5]]), L, { sh: 2, y0: -5, y1: 9 }); cel(c, rr(-4, -2, 10, 9, 2), B, { metal: true, lw: 1.5, sh: 1.2, y0: -2, y1: 7 });
  });
  const head = P(80, 86, 40, 62, (c) => {
    for (let i = 0; i < 5; i++) cel(c, circ(-10 - i * 2.4, -10 + i * 5.2, 4.6 - i * 0.45, 4), '#a6794e', { lw: 1.5, sh: 1.4 });
    visage(c, '#d9a27c', { brow: '#6e4a2c', iris: '#5a6b52' });
    cel(c, blob([[-15, -3], [-16, -20], [-8, -33], [5, -35], [15, -28], [15, -21], [4, -23], [-3, -17], [-4, -4], [-8, 2]]), I, { sh: 3.4, y0: -35, y1: 2 });
    line(c, new Path2D('M15 -21 L4 -23 L-3 -17 L-4 -4'), B, 2); line(c, new Path2D('M-8 -32 Q-14 -20 -12 -4'), rgba(B, 0.6), 1.2);
    cel(c, blob([[-15, -24], [-20, -35], [-12, -34], [-12, -45], [-3, -39], [3, -50], [8, -38], [12, -34], [4, -34], [-7, -30]], 0.6), B, { metal: true, sh: 2.4, y0: -50, y1: -26 });
    cel(c, blob([[-11, -2], [13, -1], [11, 6], [-10, 6]]), L, { sh: 1.8, y0: -3, y1: 7 });
  });
  const shield = P(120, 120, 46, 62, (c) => {
    const X = 14, Y = -2; c.translate(X, Y); c.scale(0.86, 0.86);
    cel(c, poly(oct(58)), B, { metal: true, sh: 8, y0: -56, y1: 56, lw: 3.4 }); cel(c, poly(oct(50)), I, { sh: 7, y0: -50, y1: 50 });
    cel(c, poly(oct(38)), T, { sh: 5, y0: -38, y1: 38, lw: 2 }); cel(c, poly(oct(28)), I, { sh: 4, y0: -28, y1: 28, lw: 2 });
    for (const [x, y] of oct(44)) cel(c, circ(x, y, 2.6), B, { lw: 1.2, sh: 0.8 });
    cel(c, poly([[-50, 14], [-37, 8], [-31, 22], [-44, 29]]), mix(I, B, 0.55), { lw: 1.8, sh: 2 }); for (const [x, y] of [[-45, 15], [-37, 12], [-34, 21], [-42, 25]]) { c.fillStyle = INK; c.fill(circ(x, y, 1.2)); } // toppa
    line(c, new Path2D('M20 -44 L29 -35 L25 -30'), rgba(INK, 0.4), 1.6); cel(c, poly(oct(14)), B, { metal: true, sh: 2.4, y0: -14, y1: 14 });
    glow(c, 0, 0, 27, H, 0.9); c.fillStyle = mix(H, '#fff6dc', 0.35); c.fill(poly(oct(8.4))); line(c, poly(oct(8.4)), INK, 1.8);
  });
  const l = limbs({ a: T, b: I, hand: L, aw: 14, al: 21, lw: 17, ll: 27, boot: L, cuff: (c, d) => cel(c, rr(-7, 9, 14, 5, 2), d ? fade(L) : L, { lw: 1.4, sh: 1 }), knee: (c, d) => cel(c, poly(([[-7, -4], [6, -5], [8, 3], [0, 8], [-7, 3]])), d ? fade(B) : B, { metal: true, lw: 1.6, sh: 1.2, y0: -5, y1: 8 }) });
  return humanoid('b0', 140, { hip: 60, torso: 48, shX: 19, shY: 41, arm: 21, leg: 27, hipX: 8, headY: -49 }, { torso, head, ...l }, { shield }, [{ n: 'weapon', p: 'torso', x: 27, y: -10, part: 'shield', z: 60 }]);
}

// 2 — Brontar, il Cantore del Tuono: barba di rame, fasce color temporale, un maglio a campana e cinque campane nell'aria.
function brontar(): RigDef {
  const S1 = '#5b7f97', D = '#38475c', W = '#e6e8ec', Y = '#f4d76a', R = '#b8602f', Q = '#3f8f94', K = '#c98f72';
  const torso = P(104, 100, 52, 66, (c) => {
    cel(c, blob([[-14, 4], [-22, 26], [-8, 20], [1, 28], [8, 20], [21, 25], [14, 4]], 0.7), Q, { sh: 4, y0: 2, y1: 28 }); cel(c, blob([[-3, 4], [-8, 24], [0, 19], [7, 27], [8, 4]], 0.7), Y, { sh: 2, lw: 1.7, y0: 4, y1: 28 });
    cel(c, blob([[-15, 6], [-20, -16], [-26, -36], [0, -48], [27, -36], [21, -16], [15, 6]]), D, { sh: 5, y0: -48, y1: 8 });
    for (let i = 0; i < 3; i++) cel(c, blob([[-20 + i * 2, -34 + i * 11], [1, -40 + i * 11], [22 - i * 2, -34 + i * 11], [20 - i * 2, -26 + i * 11], [1, -29 + i * 11], [-18 + i * 2, -26 + i * 11]], 0.7), S1, { metal: true, sh: 2, lw: 1.9, y0: -40 + i * 11, y1: -24 + i * 11 });
    cel(c, blob([[-23, -40], [-10, -46], [18, -8], [15, 0], [8, -2]], 0.6), Q, { sh: 2, lw: 1.8 }); neon(c, new Path2D('M10 -37 L4 -28 L10 -26 L5 -17'), '#bfe6ff', 1.5, 4);
    cel(c, blob([[-15, -1], [0, 2], [15, -1], [15, 6], [0, 9], [-15, 6]]), Y, { metal: true, sh: 1.6, lw: 1.8, y0: -2, y1: 9 });
    for (let i = 0; i < 9; i++) cel(c, blob([[-36 + i * 3.2, -34 - Math.sin(i * 0.5) * 8], [-40 + i * 3.6, -26 + (i % 2) * 5 - Math.sin(i * 0.4) * 6], [-30 + i * 3.2, -32 - Math.sin(i * 0.5) * 7]], 0.8), W, { lw: 1.4, sh: 1.4, dark: '#8c95a6', y0: -44, y1: -20 });
    cel(c, blob([[-36, -34], [-26, -46], [-8, -46], [-6, -38], [-20, -31], [-34, -26]]), W, { sh: 3, lw: 1.8, dark: '#8c95a6', y0: -46, y1: -26 });
  });
  const head = P(100, 100, 52, 60, (c) => {
    cel(c, blob([[-8, -30], [-22, -30], [-38, -24], [-28, -20], [-40, -10], [-26, -10], [-30, 2], [-14, -2], [-4, -10]], 0.8), R, { sh: 4, y0: -32, y1: 4 }); // chioma tirata dal vento
    visage(c, K, { brow: R, iris: '#3f7f94' });
    cel(c, blob([[-6, -10], [2, -7], [8, -8], [15, -9], [15, 2], [11, 14], [13, 25], [5, 20], [2, 30], [-3, 17], [-9, 6]], 0.8), R, { sh: 3.4, y0: -10, y1: 30 }); c.fillStyle = '#4a1a1a'; c.fill(blob([[4, -5], [12, -6], [10, -1], [5, -1]])); c.fillStyle = '#fff'; c.fill(rr(5, -5.4, 6, 1.7, 0.8));
    for (const [x, y] of [[4, 14], [8.6, 20]]) cel(c, rr(x - 2.6, y, 5.2, 4, 1.4), Y, { metal: true, lw: 1.2, sh: 0.8, y0: y, y1: y + 4 });
    cel(c, blob([[-13, -16], [-12, -29], [2, -34], [15, -27], [15, -21], [2, -25], [-8, -20]]), R, { sh: 2.6, y0: -34, y1: -14 }); cel(c, blob([[-12, -22], [2, -28], [15, -23], [15, -19.6], [2, -24], [-11, -18]], 0.7), S1, { metal: true, lw: 1.6, sh: 1, y0: -28, y1: -18 });
  });
  const bell = (c: Ctx, k: number) => { c.save(); c.scale(k, k); cel(c, blob([[-6, -20], [6, -20], [11, -4], [17, 10], [17, 14], [-17, 14], [-17, 10], [-11, -4]], 0.6), S1, { metal: true, sh: 3, lw: 2, y0: -20, y1: 14, light: '#dff2fb' }); cel(c, rr(-18, 9, 36, 6, 2.4), Y, { metal: true, lw: 1.6, sh: 1.2, y0: 9, y1: 15 }); cel(c, circ(0, 18, 4.4), D, { lw: 1.4, sh: 1 }); line(c, circ(0, -24, 3.6), INK, 3.4); line(c, circ(0, -24, 3.6), Y, 1.6); c.restore(); };
  const drum = P(56, 60, 28, 32, (c) => bell(c, 1));
  // il maglio: una campana di traverso su un'asta corta, quando colpisce canta
  const mallet = P(86, 60, 10, 30, (c) => { cel(c, rr(-8, -3.4, 52, 6.8, 3), '#5b3d2e', { lw: 1.8, sh: 1.2 }); for (let x = 0; x < 34; x += 6) line(c, new Path2D(`M${x} -3.4 L${x + 4} 3.4`), rgba(Y, 0.8), 1.4); c.save(); c.translate(54, 0); cel(c, blob([[-14, -11], [10, -14], [17, -24], [22, -24], [22, 24], [17, 24], [10, 14], [-14, 11]], 0.5), S1, { metal: true, sh: 4, lw: 2.4, y0: -24, y1: 24, light: '#dff2fb' }); cel(c, rr(-17, -13, 8, 26, 3), Y, { metal: true, lw: 1.8, sh: 1.4, y0: -13, y1: 13 }); line(c, new Path2D('M-2 -11 Q3 0 -2 11 M6 -12 Q11 0 6 12'), '#bfe6ff', 1.7); c.restore(); });
  const l = limbs({ a: K, b: D, hand: K, aw: 15, al: 21, lw: 16, ll: 27, boot: '#5b3d2e', cuff: (c, d) => { cel(c, rr(-8, 2, 16, 14, 3), d ? fade(S1) : S1, { metal: true, lw: 1.7, sh: 1.6, y0: 2, y1: 16 }); }, knee: (c, d) => cel(c, rr(-7, -3, 14, 9, 3), d ? fade(S1) : S1, { metal: true, lw: 1.5, sh: 1.2, y0: -3, y1: 6 }) });
  const db: Bone[] = []; for (let i = 0; i < 5; i++) { const a = -2.75 + i * 0.6; db.push({ n: 'drum' + i, p: 'torso', x: Math.cos(a) * 72, y: -40 + Math.sin(a) * 64, part: 'drum', z: 1 }); }
  return humanoid('b1', 138, { hip: 60, torso: 44, shX: 20, shY: 36, arm: 21, leg: 27, hipX: 7, headY: -45 }, { torso, head, ...l }, { drum, mallet }, [...db, { n: 'weapon', p: 'armN2', x: 0, y: 25, part: 'mallet', z: 52 }]);
}

// 3 — Gravorn, il Cuore di Basalto: colonne esagonali cresciute sulle spalle, testa minuscola, vene di rame che respirano.
function gravorn(): RigDef {
  const R = '#474455', M = '#6b6672', D = '#2e2b3b', G = '#ff9440', A = '#c9ac82', V = '#c2603a';
  const vein = (c: Ctx, d: string) => neon(c, new Path2D(d), G, 2.4, 6);
  const rock = (c: Ctx, pts: [number, number][], col = R, y0 = -40, y1 = 40) => cel(c, poly(pts), col, { sh: 7, y0, y1, lw: 3.2 });
  const col = (c: Ctx, x: number, y: number, h: number, w: number, r: number) => { c.save(); c.translate(x, y); c.rotate(r); cel(c, poly([[-w, 8], [-w, -h], [w, -h], [w, 8]]), R, { sh: 4, lw: 2.6, y0: -h, y1: 8 }); line(c, new Path2D(`M${-w * 0.3} ${-h} L${-w * 0.3} 8`), rgba(INK, 0.5), 1.8); cel(c, poly([[-w, -h], [-w * 0.45, -h - w * 0.55], [w * 0.55, -h - w * 0.55], [w, -h], [w * 0.45, -h + w * 0.42], [-w * 0.55, -h + w * 0.42]]), M, { sh: 1.6, lw: 2.2, y0: -h - 8, y1: -h + 6 }); c.restore(); };
  const torso = P(230, 200, 118, 166, (c) => {
    col(c, -74, -78, 34, 13, -0.42); col(c, -52, -92, 46, 13, -0.24); col(c, -28, -102, 38, 13, -0.1); col(c, -4, -104, 26, 11, 0.02); col(c, 62, -88, 20, 12, 0.36);
    rock(c, [[-40, 26], [-66, -14], [-90, -58], [-66, -92], [-14, -106], [38, -102], [78, -74], [74, -28], [44, 24]], R, -108, 28);
    rock(c, [[-84, -60], [-62, -90], [-26, -98], [-20, -70], [-46, -48]], M, -98, -46); rock(c, [[36, -98], [74, -74], [70, -48], [40, -56]], M, -98, -46);
    rock(c, [[-14, -70], [28, -76], [56, -46], [46, -16], [6, -12], [-16, -36]], mix(R, M, 0.45), -76, -10);
    vein(c, 'M18 -74 L12 -54 L28 -40 L18 -24 L26 -12'); vein(c, 'M-60 -56 L-40 -40 L-48 -18 L-32 0'); vein(c, 'M12 -54 L-10 -48 L-20 -30'); glow(c, 20, -42, 34, G, 0.4);
    for (const [x, r] of [[-34, 0.08], [-14, 0], [8, -0.05], [28, -0.1]]) { c.save(); c.translate(x, 6); c.rotate(r); cel(c, poly([[-13, -5], [13, -6], [10, 32 + (x % 5)], [2, 25], [-6, 35], [-12, 26]]), A, { sh: 4, lw: 2.4, y0: -5, y1: 34 }); c.restore(); }
    cel(c, blob([[-46, -4], [0, 4], [50, -6], [50, 6], [0, 16], [-44, 8]]), dk(A, 0.3), { sh: 2.4, lw: 2.4 }); for (const x of [-22, 6, 32]) cel(c, circ(x, 7, 5.4), V, { lw: 1.8, sh: 1.6, y0: 1, y1: 13 });
  });
  const head = P(76, 70, 30, 48, (c) => { rock(c, [[-20, 6], [-23, -16], [-8, -34], [18, -33], [30, -17], [27, 6], [10, 14], [-10, 13]], mix(R, M, 0.4), -34, 14); rock(c, [[-12, -24], [6, -40], [24, -28], [30, -17], [-2, -14]], M, -40, -14); eyes(c, [[9, -9], [21, -10]], G, 3); line(c, new Path2D('M4 -14 L13 -12 M26 -15 L18 -12.4'), INK, 2.6); c.fillStyle = INK; c.fill(poly([[1, 3], [24, 0], [20, 8], [5, 9]])); vein(c, 'M-14 -14 L-8 -4 L-13 6'); });
  const arm1 = (k: string, m: string) => P(84, 92, 42, 24, (c) => { rock(c, [[-22, -8], [2, -14], [24, -4], [21, 26], [15, 54], [-14, 54], [-23, 22]], k, -14, 54); rock(c, [[-28, 2], [-22, -16], [2, -22], [26, -14], [30, 4], [10, 14], [-14, 14]], m, -22, 14); });
  const arm2 = (k: string, m: string, on: boolean) => P(116, 128, 58, 18, (c) => { rock(c, [[-17, -8], [17, -8], [27, 24], [29, 50], [-27, 50], [-25, 22]], k, -10, 52); const t = on ? A : fade(A); cel(c, blob([[-28, 27], [0, 33], [29, 28], [30, 43], [0, 48], [-28, 42]], 0.7), t, { sh: 3, lw: 2.4, y0: 27, y1: 48 }); line(c, new Path2D('M-26 34 Q0 40 28 35'), rgba(INK, 0.5), 1.6); rock(c, [[-38, 50], [-10, 42], [32, 46], [45, 68], [35, 96], [-4, 102], [-38, 92], [-46, 68]], m, 42, 102); line(c, new Path2D('M-14 98 L-12 76 M8 100 L8 76 M29 94 L27 74'), INK, 3); if (on) vein(c, 'M-6 2 L4 12 L-4 24 M-28 60 L-14 66 L-2 58 L14 66 L30 60'); });
  const leg1 = (k: string) => P(66, 60, 33, 16, (c) => rock(c, [[-21, -10], [19, -10], [23, 14], [16, 34], [-18, 34], [-23, 12]], k, -10, 34));
  const leg2 = (k: string, m: string) => P(96, 62, 38, 12, (c) => { rock(c, [[-17, -6], [17, -6], [21, 18], [24, 28], [-24, 28], [-22, 14]], k, -6, 28); rock(c, [[-28, 22], [24, 20], [48, 28], [50, 36], [-30, 36]], m, 20, 36); line(c, new Path2D('M20 36 L18 28 M34 36 L31 27'), INK, 2.4); });
  return humanoid('b2', 215, { hip: 62, torso: 90, shX: 66, shY: 66, arm: 48, leg: 28, hipX: 28, headX: 34, headY: -86 }, { torso, head, arm1: arm1(R, M), arm2: arm2(R, M, true), farm1: arm1(D, fade(M)), farm2: arm2(D, fade(M), false), leg1: leg1(R), leg2: leg2(R, M), fleg1: leg1(D), fleg2: leg2(D, fade(M)) });
}

// 4 — Vittoria Vòltera, la Maestra dei Motori: caldaia sulla schiena, occhiali a tre lenti, esoscheletro spaiato, due droni.
function vittoria(): RigDef {
  const B = '#c79443', N = '#262a35', T = '#1f6a74', H = '#a8482a', K = '#c08663', Gc = '#8ff5ff', O = '#ff9a45', L = '#efe3cd';
  const torso = P(84, 92, 40, 64, (c) => {
    cel(c, blob([[-11, 6], [-12, -12], [-16, -36], [0, -44], [16, -36], [12, -12], [12, 6]]), N, { sh: 4, y0: -44, y1: 8 });
    cel(c, blob([[-15, -37], [0, -44], [5, -30], [2, 2], [-10, 4], [-12, -12]], 0.7), T, { sh: 3.4, lw: 1.9, y0: -44, y1: 4 }); line(c, new Path2D('M4 -40 L2 2'), L, 1.6); for (const y of [-32, -22, -12]) cel(c, circ(4.6, y, 1.7), B, { lw: 1, sh: 0.6 });
    // esoscheletro: un solo lato è rinforzato
    cel(c, poly([[5, -41], [17, -36], [16, -24], [7, -26]]), B, { metal: true, sh: 2, lw: 1.8, y0: -41, y1: -24 }); line(c, new Path2D('M14 -25 Q18 -12 12 0'), INK, 5); line(c, new Path2D('M14 -25 Q18 -12 12 0'), B, 2.6); cel(c, circ(12, 0, 3.6), B, { metal: true, lw: 1.5, sh: 1, y0: -4, y1: 4 });
    cel(c, blob([[-14, 0], [0, 3], [13, 0], [14, 8], [0, 11], [-14, 8]]), '#5b3d2e', { sh: 1.8, y0: 0, y1: 11 }); cel(c, rr(-13, 5, 8, 11, 2), '#7a5236', { lw: 1.6, sh: 1.4 }); line(c, new Path2D('M8 8 L10 18 M7 18 L13 18'), INK, 3.6); line(c, new Path2D('M8 8 L10 18 M7 18 L13 18'), L, 1.7);
  });
  const boiler = P(66, 86, 48, 60, (c) => { // la caldaia: rame, manometro, due scarichi
    for (const x of [-30, -16]) { cel(c, rr(x - 4, -56, 8, 26, 3), N, { sh: 1.6, y0: -56, y1: -30 }); cel(c, rr(x - 5.4, -57, 10.8, 5, 2), B, { metal: true, lw: 1.5, sh: 1, y0: -57, y1: -52 }); }
    cel(c, rr(-42, -40, 38, 50, 14), B, { metal: true, sh: 5, y0: -40, y1: 10, lw: 2.6, light: '#ffe0a0' }); for (const y of [-28, 0]) { cel(c, rr(-44, y, 42, 5, 2), dk(B, 0.35), { lw: 1.6, sh: 1 }); for (let x = -40; x < -4; x += 8) { c.fillStyle = L; c.fill(circ(x, y + 2.5, 1.2)); } }
    c.fillStyle = INK; c.fill(circ(-23, -13, 10)); glow(c, -23, -13, 20, O, 0.8); c.fillStyle = L; c.fill(circ(-23, -13, 7.6)); line(c, new Path2D('M-23 -13 L-18 -17'), '#c2321f', 1.9); line(c, circ(-23, -13, 8.6), B, 2);
  });
  const head = P(88, 84, 50, 56, (c) => {
    cel(c, blob([[-8, -34], [-20, -44], [-36, -40], [-44, -24], [-36, -28], [-38, -14], [-28, -24], [-22, -22], [-10, -26]], 0.8), H, { sh: 3.4, y0: -46, y1: -14 }); // coda alta
    visage(c, K, { brow: H, mouth: 'M4.4 -5 Q8.6 -2.6 11.600 -6.4' }); cel(c, blob([[-10, -8], [-12, -22], [-4, -32], [6, -32], [15, -25], [12, -21], [3, -24], [-4, -18], [-5, -8]]), H, { sh: 2.6, y0: -33, y1: -8 });
    line(c, new Path2D('M-11 -18 L3 -15'), INK, 5); line(c, new Path2D('M-11 -18 L3 -15'), '#7a5236', 2.6);
    for (const [x, r] of [[3.6, 4.8], [12, 4]] as const) { cel(c, circ(x, -14, r + 1.4), B, { metal: true, lw: 1.6, sh: 1, y0: -20, y1: -8 }); glow(c, x, -14, 9, Gc, 0.7); c.fillStyle = Gc; c.fill(circ(x, -14, r - 0.6)); c.fillStyle = '#fff'; c.fill(circ(x - 1.2, -15.4, 1.2)); } cel(c, circ(7.400, -23, 3.4), B, { metal: true, lw: 1.4, sh: 0.8, y0: -26, y1: -20 }); c.fillStyle = O; c.fill(circ(7.400, -23, 1.8));
  });
  const drone = P(60, 46, 30, 24, (c) => { for (const s of [-1, 1]) { c.fillStyle = 'rgba(170,240,255,.42)'; const w = blob([[0, -4], [s * 12, -19], [s * 27, -17], [s * 18, -6]]); c.fill(w); line(c, w, INK, 1.5); } cel(c, blob([[-12, 0], [-6, -9], [7, -9], [14, 0], [7, 8], [-7, 8]]), T, { metal: true, sh: 2.4, y0: -9, y1: 8, lw: 2 }); cel(c, circ(8, -1, 5.4), B, { metal: true, lw: 1.5, sh: 1, y0: -6, y1: 5 }); glow(c, 9, -1, 10, Gc, 0.9); c.fillStyle = Gc; c.fill(circ(9, -1, 3)); line(c, new Path2D('M-6 7 L-10 15 M0 8 L0 16 M6 7 L10 14'), INK, 2); });
  const arm = (k: string) => P(34, 42, 17, 12, (c) => { cel(c, limb(22, 11, 9), k, { sh: 2.4, y0: -4, y1: 24 }); });
  const emit = P(56, 66, 28, 12, (c) => { cel(c, limb(16, 9, 9), N, { sh: 2 }); cel(c, blob([[-10, 6], [10, 6], [13, 22], [10, 32], [-10, 32], [-13, 22]], 0.6), B, { metal: true, sh: 3, y0: 6, y1: 32 }); for (const x of [-9, 0, 9]) cel(c, poly([[x - 4, 28], [x + 4, 28], [x * 1.5 + 2.4, 42], [x * 1.5 - 2.4, 42]]), dk(B, 0.3), { lw: 1.6, sh: 1 }); glow(c, 0, 38, 20, Gc, 0.9); c.fillStyle = Gc; c.fill(circ(0, 35, 5)); c.fillStyle = '#fff'; c.fill(circ(0, 35, 2.4)); });
  const tool = P(50, 62, 24, 12, (c) => { const f = fade; cel(c, limb(18, 9, 9), f(N), { sh: 2 }); cel(c, rr(-8, 5, 16, 16, 4), f(B), { metal: true, sh: 2, y0: 5, y1: 21 }); cel(c, blob([[-6, 20], [6, 20], [7, 28], [-6, 28]]), f(K), { sh: 1.6 }); line(c, new Path2D('M0 24 L0 42'), INK, 6); line(c, new Path2D('M0 24 L0 42'), f(L), 3); cel(c, poly([[-7, 36], [-3, 44], [3, 44], [7, 36], [9, 46], [0, 51], [-9, 46]]), f(L), { metal: true, lw: 1.6, sh: 1, y0: 36, y1: 51 }); });
  const l = limbs({ a: N, b: '#5b3d2e', hand: K, aw: 11, al: 20, lw: 13, ll: 25, boot: B, knee: (c, d) => { cel(c, circ(1, 0, 5), d ? fade(B) : B, { metal: true, lw: 1.5, sh: 1, y0: -5, y1: 5 }); line(c, new Path2D('M5 3 L6 20'), INK, 3.6); line(c, new Path2D('M5 3 L6 20'), d ? fade(B) : B, 1.8); } });
  return humanoid('b3', 150, { hip: 66, torso: 42, shX: 14, shY: 34, arm: 20, leg: 25, hipX: 5, headY: -42 }, { torso, head, ...l, arm1: arm(T), arm2: emit, farm1: arm(fade(N)), farm2: tool }, { boiler, drone }, [{ n: 'boiler', p: 'torso', x: 0, y: -4, part: 'boiler', z: 3 }, { n: 'drone0', p: 'torso', x: -46, y: -66, part: 'drone', z: 2 }, { n: 'drone1', p: 'torso', x: 50, y: -74, part: 'drone', z: 58 }]);
}

// 5 — Ilarion, l'Architetto delle Pieghe: una veste a strati che sembra carta spessa piegata, polsi da origami, rune che orbitano.
function ilarion(): RigDef {
  const N = '#343a80', U = '#7a3f72', W = '#f4e8d0', G = '#e0b04a', K = '#c79a7a', H = '#1d1a28';
  const torso = P(124, 160, 60, 66, (c) => {
    // quattro strati di carta, ognuno con la sua piega
    cel(c, poly([[-13, -8], [15, -8], [26, 30], [38, 78], [22, 70], [10, 82], [-4, 71], [-20, 83], [-40, 72], [-26, 30]]), U, { sh: 6, y0: -8, y1: 84 }); line(c, new Path2D('M-12 -4 L-22 80 M12 -4 L24 70'), rgba('#ffffff', 0.16), 1.6);
    cel(c, poly([[-15, -10], [6, -10], [2, 24], [8, 62], [-6, 55], [-18, 68], [-33, 56], [-24, 24]]), N, { sh: 6, y0: -10, y1: 68 }); cel(c, poly([[-2, -10], [16, -10], [22, 24], [27, 56], [15, 50], [6, 60]]), W, { sh: 4, dark: '#a5906e', y0: -10, y1: 60 });
    line(c, new Path2D('M-14 0 L-27 54 M-6 2 L-9 54'), rgba('#c9d0ff', 0.4), 1.5); line(c, new Path2D('M8 -4 L14 48'), rgba('#7a5a3a', 0.45), 1.4);
    cel(c, poly([[-16, 2], [-19, -34], [-9, -51], [10, -52], [20, -34], [17, 2]]), N, { sh: 5, y0: -52, y1: 2 }); cel(c, poly([[-5, -51], [11, -51], [6, -26], [2, -6], [-3, -26]]), W, { sh: 2.4, dark: '#a5906e', lw: 1.8, y0: -52, y1: -6 });
    cel(c, poly([[-26, -46], [-6, -54], [0, -42], [-16, -26], [-30, -32]]), U, { sh: 3, lw: 2.2, y0: -54, y1: -26 }); cel(c, poly([[27, -45], [9, -54], [4, -42], [18, -27], [30, -32]]), U, { sh: 3, lw: 2.2, y0: -54, y1: -26 }); line(c, new Path2D('M-26 -46 L-8 -40 M27 -45 L10 -40'), rgba('#ffffff', 0.3), 1.3);
    cel(c, poly([[-16, -8], [17, -8], [19, 2], [-18, 2]]), G, { metal: true, sh: 1.6, lw: 1.8, y0: -8, y1: 2 }); neon(c, new Path2D('M-14 -22 L-8 -26 L-10 -18 M-13 -12 L-6 -14'), G, 1.2, 3);
  });
  const head = P(76, 88, 38, 62, (c) => {
    cel(c, blob([[-8, -30], [-17, -20], [-19, 4], [-14, 16], [-8, 4], [-4, -8]], 0.8), H, { sh: 3, light: '#4a4560', y0: -30, y1: 16 }); cel(c, blob([[-14, -14], [-17, 4], [-13, 14], [-11, 0]], 0.8), '#d6d6e0', { lw: 1.2, sh: 1 });
    visage(c, K, { brow: H, iris: N, mouth: 'M5 -4.600 L10.4 -5' }); cel(c, blob([[-11, -8], [-13, -24], [-4, -35], [7, -34], [15, -26], [9, -26], [1, -23], [-4, -16], [-6, -6]]), H, { sh: 2.6, light: '#4a4560', y0: -35, y1: -6 }); cel(c, blob([[-2, -34], [2, -34], [-3, -24], [-7, -14], [-7, -24]]), '#d6d6e0', { lw: 1, sh: 1 }); cel(c, blob([[1, 0], [9, -1], [8, 5], [5, 11], [2, 6]]), H, { lw: 1.4, sh: 1, light: '#4a4560' });
  });
  const a1 = (k: string) => P(40, 52, 20, 12, (c) => cel(c, poly([[-9, -7], [8, -7], [11, 24], [-11, 26]]), k, { sh: 3, y0: -7, y1: 26 }));
  const a2 = (k: string, w: string, m: string, sk: string) => P(68, 66, 34, 12, (c) => { cel(c, poly([[-8, -5], [8, -5], [21, 20], [9, 31], [0, 22], [-9, 32], [-22, 20]]), k, { sh: 3.4, y0: -5, y1: 32 }); cel(c, poly([[-22, 20], [-9, 32], [0, 22], [9, 31], [21, 20], [12, 14], [0, 17], [-12, 14]]), w, { sh: 1.6, lw: 1.8, y0: 14, y1: 32 }); line(c, new Path2D('M0 -2 L0 17 M-6 4 L-15 17'), rgba(m, 0.9), 1.4); cel(c, blob([[-5, 26], [5, 26], [6, 34], [4, 42], [0, 36], [-4, 40], [-6, 32]], 0.8), sk, { sh: 1.6, y0: 26, y1: 42 }); });
  const page = P(30, 46, 15, 23, (c) => { cel(c, poly([[-7, -20], [8, -17], [6, 0], [8, 18], [-6, 20], [-8, 2]]), W, { sh: 2, dark: '#b9a07a', lw: 1.8, y0: -20, y1: 20 }); neon(c, new Path2D('M-2 -12 L3 -8 L-2 -4 M0 1 L0 8 M-3 5 L3 5 M-2 13 L3 12'), G, 1.4, 3); });
  const pg: Bone[] = [0, 1, 2, 3].map((i) => ({ n: 'page' + i, p: 'hips', x: 0, y: -46, part: 'page', z: i < 2 ? 1 : 60 }));
  return humanoid('b4', 150, { hip: 84, torso: 52, shX: 17, shY: 46, arm: 24, leg: 1, hipX: 1, headY: -52 }, { torso, head, arm1: a1(N), arm2: a2(N, W, G, K), farm1: a1(fade(U)), farm2: a2(fade(U), fade(W), fade(G), fade(K)) }, { page }, pg);
}

// 6 — Lùmina, la Tessitrice di Fili: magenta e crema, rocchetti ai fianchi, un ago lungo quanto lei.
function lumina(): RigDef {
  const M = '#cf2f7c', C = '#f8ead6', N = '#2c2350', Y = '#ffd25c', K = '#b97a58', H = '#5a3626';
  const spool = (c: Ctx, x: number, y: number, k = 1, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); cel(c, rr(-5, -5, 10, 10, 1.5), Y, { lw: 1.4, sh: 1.4, y0: -5, y1: 5 }); for (const u of [-2.4, 0, 2.4]) line(c, new Path2D(`M-5 ${u} L5 ${u + 1}`), rgba('#8a4a10', 0.6), 0.8); cel(c, rr(-7, -7.6, 14, 3.4, 1.4), C, { lw: 1.3, sh: 0.8 }); cel(c, rr(-7, 4.4, 14, 3.4, 1.4), C, { lw: 1.3, sh: 0.8 }); c.restore(); };
  const torso = P(64, 66, 32, 46, (c) => {
    cel(c, blob([[-9, 6], [-9, -8], [-13, -27], [0, -34], [13, -27], [9, -8], [9, 6]]), M, { sh: 3.4, y0: -34, y1: 6 }); cel(c, poly([[-12, -28], [-2, -33.500], [9, -4], [6, 6], [-2, 6], [-4, -8]]), C, { lw: 1.7, sh: 1.8, y0: -34, y1: 6 });
    line(c, new Path2D('M-8 -26 L-3 -22 M-6 -20 L0 -16 M-4 -14 L3 -10 M-2 -8 L5 -4'), N, 1.4); // cucitura a vista
    cel(c, blob([[-10, 0], [0, 3], [10, 0], [10, 6], [0, 9], [-10, 6]]), N, { lw: 1.7, sh: 1.2 }); spool(c, -11, 6, 1, 0.3); spool(c, 11, 7, 0.9, -0.3);
  });
  const head = P(66, 66, 38, 46, (c) => {
    cel(c, blob([[-8, -24], [-18, -31], [-28, -24], [-22, -22], [-27, -13], [-16, -18], [-8, -16]], 0.8), H, { sh: 2.6, y0: -32, y1: -12 }); cel(c, rr(-13, -26, 5, 9, 2), Y, { lw: 1.4, sh: 1 });
    visage(c, K, { k: 0.94, brow: H, iris: M, mouth: 'M4 -5.6 Q8.4 -1.600 11.8 -6.6' }); cel(c, blob([[-10, -8], [-12, -20], [-5, -29], [5, -30], [14, -23], [10, -21], [4, -24], [-3, -17], [-5, -8]]), H, { sh: 2.4, y0: -30, y1: -8 });
    cel(c, blob([[-6, -17], [2, -18.4], [8, -17], [14.4, -18], [14, -9.6], [9.6, -8.4], [7.600, -10.4], [4, -8.4], [-1, -9.8]], 0.7), N, { lw: 1.5, sh: 1 }); for (const x of [3.9, 10.6]) { glow(c, x, -13, 6, Y, 0.6); c.fillStyle = '#fff8e0'; c.fill(circ(x, -13, 2.4, 1.9)); c.fillStyle = INK; c.fill(circ(x + 0.8, -13, 1.1, 1.5)); }
  });
  const needle = P(122, 30, 26, 15, (c) => { cel(c, new Path2D('M-20 -3.4 Q-10 -5 0 -3 L74 -1.400 L92 0 L74 1.4 L0 3 Q-10 5 -20 3.4 Z'), C, { metal: true, lw: 2, sh: 1, y0: -4, y1: 4 }); c.fillStyle = INK; c.fill(rr(-16, -1.6, 9, 3.2, 1.6)); neon(c, new Path2D('M-12 0 Q-24 -10 -18 10 Q-10 16 4 6 Q14 0 24 8 Q34 14 44 4'), M, 1.8, 5); });
  const l = limbs({ a: M, b: C, hand: N, aw: 9, al: 18, lw: 11, ll: 23, boot: N, cuff: (c, d) => { for (const y of [4, 8, 12]) line(c, new Path2D(`M-4 ${y} L4 ${y + 1.6}`), d ? fade(M) : M, 1.7); }, knee: (c, d) => cel(c, circ(1, 0, 4.4), d ? fade(M) : M, { lw: 1.4, sh: 1 }) });
  return humanoid('b5', 112, { hip: 50, torso: 34, shX: 11, shY: 28, arm: 18, leg: 23, hipX: 5, headY: -34 }, { torso, head, ...l }, { ring: needle }, [{ n: 'weapon', p: 'armN2', x: 0, y: 23, part: 'ring', z: 52 }]);
}

// 7 — Asteria, la Vagante delle Stelle: tuta bianca e notte, costellazioni d'oro sottili, capelli d'argento sospesi.
function asteria(): RigDef {
  const W = '#f1f0f6', N = '#1c2756', G = '#ffd98a', Bl = '#8fc4ff', H = '#dfe6f4', K = '#a8704e';
  const con = (c: Ctx, p: [number, number][], w = 1.1) => { line(c, poly(p, false), G, w); for (const [x, y] of p) { glow(c, x, y, 5, G, 0.7); c.fillStyle = '#fff6da'; c.fill(circ(x, y, 1.5)); } };
  const torso = P(96, 96, 62, 48, (c) => {
    const g = c.createLinearGradient(0, -30, -30, 40); g.addColorStop(0, N); g.addColorStop(0.55, '#4a63b8'); g.addColorStop(1, 'rgba(143,196,255,0)'); c.fillStyle = g; c.fill(blob([[-9, -31], [-28, -14], [-46, 14], [-54, 38], [-36, 30], [-28, 42], [-16, 26], [-6, -4]], 0.8)); for (const [x, y, r] of [[-44, 24, 1.8], [-34, 34, 1.4], [-50, 36, 1.2], [-24, 30, 1.6], [-38, 10, 1.1]]) { glow(c, x, y, 6, Bl, 0.8); c.fillStyle = '#fff'; c.fill(circ(x, y, r)); }
    cel(c, blob([[-9, 5], [-10, -10], [-15, -29], [0, -37], [15, -29], [10, -10], [9, 5]]), W, { sh: 3.6, dark: '#8a90c0', y0: -37, y1: 6 });
    cel(c, poly([[-15, -30], [-5, -35], [-8, -14], [-10, 4], [-10, -10]]), N, { lw: 1.6, sh: 1.4 }); cel(c, poly([[15, -30], [7, -34], [9, -14], [9, 4], [10.5, -10]]), N, { lw: 1.6, sh: 1.4 });
    con(c, [[-4, -28], [1, -21], [6, -25], [4, -13], [-3, -8], [1, 0]]); cel(c, blob([[-10, 0], [0, 3], [10, 0], [10, 5], [0, 8], [-10, 5]]), N, { lw: 1.6, sh: 1 }); c.fillStyle = G; c.fill(circ(0, 4.4, 1.8));
  });
  const head = P(110, 90, 78, 58, (c) => {
    // capelli quasi d'argento con le punte azzurre, senza peso
    for (const [p, a] of [[[[-6, -30], [-30, -46], [-62, -42], [-46, -34], [-66, -26], [-38, -24], [-8, -16]], 1], [[[-6, -20], [-34, -20], [-58, -8], [-38, -8], [-46, 6], [-22, -4], [-6, -8]], 1]] as [[number, number][], number][]) { const b = blob(p, 0.9); cel(c, b, H, { sh: 3.6, dark: '#8fa0d0', y0: -46, y1: 6 }); c.save(); c.clip(b); const g = c.createLinearGradient(-30, 0, -64, 0); g.addColorStop(0, rgba(Bl, 0)); g.addColorStop(1, rgba('#4f8cff', 0.9)); c.fillStyle = g; c.fillRect(-80, -60, 80, 80); c.restore(); void a; }
    visage(c, K, { k: 0.95, brow: '#7c86ad', iris: '#4f8cff' }); cel(c, blob([[-10, -8], [-12, -22], [-4, -32], [6, -31], [15, -23], [9, -23], [2, -25], [-4, -17], [-5, -8]]), H, { sh: 2.6, dark: '#8fa0d0', y0: -32, y1: -8 });
    con(c, [[-7, -25], [0, -27.500], [7, -26]], 1); for (const x of [4.2, 10.6]) glow(c, x, -12.7, 6, Bl, 0.7);
  });
  const mk = (len: number, w: number, dim: boolean, col: string, boot?: boolean, hnd?: boolean) => P(w * 3.4, len + w * 2.4, w * 1.6, w * 0.8, (c) => { const f = (s: string) => (dim ? fade(s) : s); cel(c, limb(len, w, w * 0.78), f(col), { sh: w * 0.24, dark: dim ? undefined : col === W ? '#8a90c0' : undefined, y0: -5, y1: len + 5 }); if (hnd || boot) { cel(c, blob(boot ? [[-w * 0.6, len * 0.42], [w * 0.55, len * 0.42], [w * 0.5, len - 1], [w * 1.2, len + w * 0.5], [-w * 0.6, len + w * 0.5]] : [[-w * 0.6, len * 0.36], [w * 0.6, len * 0.36], [w * 0.55, len + w * 0.5], [0, len + w * 0.9], [-w * 0.55, len + w * 0.5]], 0.7), f(N), { sh: 2, y0: len * 0.3, y1: len + 8 }); line(c, new Path2D(`M${-w * 0.55} ${len * 0.5} L${w * 0.5} ${len * 0.5}`), f(G), 1.6); if (!dim) glow(c, 0, len + 1, w * 1.5, boot ? G : Bl, 0.75); } });
  return humanoid('b6', 118, { hip: 54, torso: 37, shX: 12, shY: 31, arm: 18, leg: 22, hipX: 5, headY: -37 }, { torso, head, arm1: mk(18, 10, false, W), arm2: mk(18, 10, false, W, false, true), farm1: mk(18, 10, true, W), farm2: mk(18, 10, true, W, false, true), leg1: mk(22, 13, false, W), leg2: mk(20, 11, false, W, true), fleg1: mk(22, 13, true, W), fleg2: mk(20, 11, true, W, true) });
}

// 8 — Velmira, la Lama del Crepuscolo: piccola, silenziosa, un mantello a quattro lembi come ali chiuse.
function velmira(): RigDef {
  const C = '#34313d', U = '#5b3054', R = '#8a2236', V = '#8f78b8', Hc = '#17131f', K = '#d8b096', St = '#c9ccd8';
  const torso = P(60, 66, 30, 44, (c) => {
    cel(c, blob([[-9, 6], [-9, -8], [-13, -26], [0, -33], [13, -26], [9, -8], [9, 6]]), C, { sh: 3.4, light: '#6b6678', y0: -33, y1: 6 }); cel(c, poly([[-13, -26], [-7, -29], [-5, -8], [-8, 6], [-9.500, 4], [-9.5, -8]]), R, { lw: 1.4, sh: 1 }); cel(c, poly([[13, -26], [8, -29], [6, -8], [8, 6], [9.5, 4], [9.5, -8]]), R, { lw: 1.4, sh: 1 });
    line(c, new Path2D('M1.500 -31 L1.5 4'), rgba('#9a94ac', 0.7), 1.2); cel(c, blob([[-9, -30], [0, -35], [10, -30], [8, -24], [0, -26], [-7, -24]]), U, { lw: 1.7, sh: 1.6 });
    cel(c, blob([[-10, 1], [0, 4], [10, 1], [10, 6], [0, 9], [-10, 6]]), U, { lw: 1.6, sh: 1 }); for (const x of [-7, -1, 6]) cel(c, rr(x - 2, 4, 4.4, 7, 1), C, { lw: 1.2, sh: 0.8, light: '#6b6678' });
  });
  const head = P(56, 60, 28, 46, (c) => {
    cel(c, circ(-11, -9, 7.4, 6.6), Hc, { sh: 2, light: '#4c4460', lw: 1.8 }); line(c, new Path2D('M-20 -14 L-3 -5'), INK, 3.2); line(c, new Path2D('M-20 -14 L-3 -5'), St, 1.5); // spillone
    visage(c, K, { k: 0.93, brow: Hc, mouth: 'M5.600 -4.4 Q8.4 -4.4 11.4 -6' }); cel(c, blob([[-11, -7], [-13, -20], [-5, -30], [6, -30], [14, -23], [13, -18], [5, -22], [-3, -19], [-5, -8]]), Hc, { sh: 2.6, light: '#4c4460', y0: -30, y1: -7 });
    cel(c, blob([[-5, -15.500], [3, -17], [14.6, -16.6], [14, -9.4], [8.6, -8.8], [7, -10.6], [4.600, -8.6], [-1, -9.6]], 0.6), INK, { lw: 1.3, sh: 0.8, light: V }); line(c, new Path2D('M1.6 -14.6 L5 -10.6 M9.6 -14.6 L12.4 -11'), V, 1.5); glow(c, 7, -13, 9, V, 0.45);
  });
  const blade = P(74, 34, 14, 18, (c) => { cel(c, rr(-9, -2.4, 18, 4.8, 2), U, { lw: 1.6, sh: 1 }); cel(c, new Path2D('M9 -4 Q34 -17 56 -8 Q38 -7 30 1 Q20 7 9 4 Z'), St, { metal: true, sh: 1.6, y0: -15, y1: 7 }); line(c, new Path2D('M14 -4 Q34 -13 50 -8.600'), rgba(R, 0.9), 1.4); });
  // due lembi per parte: quando si apre, l'interno viola spento
  const wing = (dim: boolean) => P(100, 98, 82, 22, (c) => { const f = (s: string) => (dim ? fade(s) : s); cel(c, blob([[4, -8], [-22, -16], [-54, -4], [-72, 14], [-48, 14], [-30, 26], [-8, 18]], 0.7), f(V), { sh: 5, y0: -16, y1: 26 }); cel(c, poly([[4, -10], [-20, -14], [-50, -4], [-72, 14], [-44, 6], [-22, 10], [-4, 8]]), f(C), { sh: 3, lw: 2, light: '#6b6678', y0: -14, y1: 14 }); cel(c, blob([[4, -2], [-16, 10], [-36, 34], [-42, 66], [-26, 50], [-14, 60], [-2, 30]], 0.7), f(V), { sh: 5, y0: 0, y1: 66 }); cel(c, poly([[5, -4], [-14, 10], [-34, 36], [-42, 66], [-24, 42], [-10, 34], [2, 16]]), f(C), { sh: 3, lw: 2, light: '#6b6678', y0: -4, y1: 66 }); line(c, new Path2D('M2 -6 L-60 9 M2 0 L-36 54'), rgba(f(U), 0.9), 1.4); });
  const l = limbs({ a: C, b: Hc, hand: C, aw: 9, al: 18, lw: 11, ll: 24, boot: Hc, cuff: (c, d) => cel(c, rr(-5, 5, 10, 9, 2), d ? fade(U) : U, { lw: 1.4, sh: 1 }), knee: (c, d) => cel(c, rr(-5, -2, 10, 7, 2), d ? fade(U) : U, { lw: 1.4, sh: 1 }) });
  return humanoid('b7', 118, { hip: 52, torso: 34, shX: 11, shY: 28, arm: 18, leg: 24, hipX: 5, headY: -34 }, { torso, head, ...l }, { fan: blade, wing: wing(false), wingF: wing(true) }, [{ n: 'wingF', p: 'torso', x: 4, y: -24, part: 'wingF', z: 1 }, { n: 'wingN', p: 'torso', x: -6, y: -24, part: 'wing', z: 3 }, { n: 'weapon', p: 'armN2', x: 0, y: 22, part: 'fan', z: 52 }, { n: 'weapon2', p: 'armF2', x: 0, y: 22, part: 'fan', z: 5 }]);
}

// 9 — Mordek, il Palombaro d'Acciaio: elmo da immersione, cappotto imbottito color ghiaccio, un braccio che è una pressa.
function mordek(): RigDef {
  const I = '#9cc3d6', Gr = '#3c4452', S1 = '#b9c2cc', Cu = '#c1713f', L = '#ffd28a', D = '#6e93a8';
  const torso = P(120, 112, 60, 80, (c) => {
    cel(c, rr(-44, -58, 24, 46, 9), S1, { metal: true, sh: 4, y0: -58, y1: -12 }); cel(c, rr(-46, -44, 28, 5, 2), Cu, { metal: true, lw: 1.6, sh: 1, y0: -44, y1: -39 }); // bombola
    cel(c, blob([[-24, -2], [-34, 24], [-16, 21], [-4, 27], [6, 21], [22, 26], [32, 20], [24, -2]], 0.6), I, { sh: 6, y0: -4, y1: 28 });
    cel(c, blob([[-26, 4], [-32, -24], [-31, -48], [0, -62], [33, -48], [32, -24], [26, 4]]), I, { sh: 7, y0: -62, y1: 6 }); for (const y of [-34, -20, -6]) line(c, new Path2D(`M-30 ${y} Q-20 ${y + 6} -12 ${y + 2} M20 ${y + 2} Q27 ${y + 6} 31 ${y}`), rgba('#40647a', 0.7), 2); // trapunta
    cel(c, blob([[-15, -52], [2, -57], [19, -52], [17, -18], [2, -8], [-12, -18]], 0.7), Gr, { metal: true, sh: 4, y0: -56, y1: -8, light: '#8d98aa' }); for (const [x, y] of [[-9, -46], [13, -46], [-7, -22], [12, -22]]) cel(c, circ(x, y, 2.2), Cu, { lw: 1.2, sh: 0.8 });
    cel(c, circ(2.500, -34, 7.4), Cu, { metal: true, lw: 1.8, sh: 1.6, y0: -42, y1: -26 }); c.fillStyle = L; c.fill(circ(2.5, -34, 4.4)); line(c, new Path2D('M2.5 -34 L5.4 -37'), INK, 1.5);
    cel(c, blob([[-27, -5], [0, 1], [27, -5], [27, 6], [0, 12], [-27, 6]]), Gr, { sh: 2.6, light: '#8d98aa' }); cel(c, rr(-6, -4, 14, 14, 3), S1, { metal: true, lw: 1.7, sh: 1.4, y0: -4, y1: 10 });
  });
  const head = P(96, 88, 48, 66, (c) => {
    line(c, new Path2D('M-16 -14 Q-36 -10 -32 14'), INK, 8.4); line(c, new Path2D('M-16 -14 Q-36 -10 -32 14'), Gr, 5); for (const [x, y] of [[-24, -11], [-31, -3], [-33, 6]]) line(c, circ(x, y, 3.6), rgba(S1, 0.6), 1);
    cel(c, circ(0, -23, 26, 26), S1, { metal: true, sh: 6, y0: -50, y1: 4, lw: 2.8 }); cel(c, blob([[-25, -4], [0, 3], [25, -4], [28, 7], [0, 14], [-28, 7]]), Cu, { metal: true, sh: 2.4, y0: -4, y1: 14 }); for (const x of [-18, -6, 7, 19]) { c.fillStyle = L; c.fill(circ(x, 6 - Math.abs(x) * 0.1, 1.7)); }
    cel(c, circ(8, -22, 17), Cu, { metal: true, sh: 3, y0: -39, y1: -5 }); c.fillStyle = '#152638'; c.fill(circ(8, -22, 13)); c.save(); c.clip(circ(8, -22, 13)); c.translate(1, -7); visage(c, '#b98a70', { k: 0.86, brow: '#3b3440', iris: '#6fa3c0', mouth: 'M4.6 -4.4 L10.8 -4.4' }); c.fillStyle = '#4a4450'; c.fill(blob([[-6, -5], [4, -2], [13, -6], [10, 5], [0, 6]])); c.restore(); c.fillStyle = 'rgba(159,230,255,.2)'; c.fill(circ(8, -22, 13)); shine(c, 2, -29, 4.6, 2.2, 0.75); line(c, circ(8, -22, 13), INK, 2);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; cel(c, circ(8 + Math.cos(a) * 15.2, -22 + Math.sin(a) * 15.2, 1.7), L, { lw: 0.9, sh: 0.5 }); } cel(c, rr(-22, -30, 10, 15, 4), Gr, { sh: 2, light: '#8d98aa' }); line(c, new Path2D('M-20 -26 L-14 -26 M-20 -22.500 L-14 -22.5 M-20 -19 L-14 -19'), S1, 1.3); cel(c, rr(-5, -55, 10, 8, 2), Cu, { metal: true, lw: 1.7, sh: 1, y0: -55, y1: -47 });
  });
  const l = limbs({ a: I, b: D, hand: Gr, aw: 18, al: 22, lw: 20, ll: 21, boot: Gr, cuff: (c, d) => cel(c, rr(-9, 10, 18, 6, 3), d ? fade(Cu) : Cu, { metal: true, lw: 1.6, sh: 1, y0: 10, y1: 16 }), knee: (c, d) => cel(c, rr(-9, -3, 18, 9, 3), d ? fade(Gr) : Gr, { lw: 1.7, sh: 1.4 }) });
  const a1 = P(66, 66, 33, 22, (c) => { cel(c, circ(0, 0, 18), S1, { metal: true, sh: 4.6, y0: -18, y1: 18 }); cel(c, circ(0, 0, 8), Cu, { metal: true, sh: 2, lw: 1.8, y0: -8, y1: 8 }); cel(c, rr(-10, 12, 20, 18, 4), Gr, { sh: 2.6, light: '#8d98aa' }); for (const x of [-6.500, 6.5]) { cel(c, rr(x - 2.4, 9, 4.8, 24, 2), S1, { metal: true, lw: 1.4, sh: 1, y0: 9, y1: 33 }); } });
  const claw = P(94, 118, 47, 16, (c) => { cel(c, blob([[-15, -6], [15, -6], [23, 16], [21, 44], [-21, 44], [-23, 16]], 0.6), S1, { metal: true, sh: 5, y0: -6, y1: 44, lw: 2.8 }); for (const y of [6, 34]) cel(c, rr(-23, y, 46, 6, 2.4), Cu, { metal: true, lw: 1.7, sh: 1.2, y0: y, y1: y + 6 }); for (const x of [-12, 12]) cel(c, rr(x - 4, 13, 8, 20, 3), Gr, { lw: 1.7, sh: 1.6, light: '#8d98aa' }); c.fillStyle = INK; c.fill(circ(0, 23, 6)); glow(c, 0, 23, 13, L, 0.8); c.fillStyle = L; c.fill(circ(0, 23, 3.6)); for (const s of [-1, 1]) { c.save(); c.translate(s * 11, 46); c.scale(s, 1); cel(c, poly([[-8, -4], [13, -4], [23, 18], [18, 46], [3, 52], [8, 24], [-4, 12]]), S1, { metal: true, sh: 4, lw: 2.6, y0: -4, y1: 52 }); cel(c, circ(2, 2, 5), Cu, { metal: true, lw: 1.6, sh: 1.2, y0: -3, y1: 7 }); line(c, new Path2D('M8 24 L13 27 M6 32 L12 34 M5 40 L11 41'), INK, 2.2); c.restore(); } });
  return humanoid('b8', 142, { hip: 50, torso: 58, shX: 30, shY: 42, arm: 22, leg: 21, hipX: 12, headY: -56, headX: 4 }, { torso, head, ...l, arm1: a1, arm2: claw });
}

// 10 — Ticèra, la Viandante dei Secondi: minuta, tutto quello che porta è troppo grande per lei, e sul petto ha una clessidra.
function ticera(): RigDef {
  const Cu = '#c0713c', Sa = '#e6c48c', T = '#1f6f68', G = '#ffd98a', Tq = '#7ff0e6', H = '#4a2c22', K = '#c98f68', L = '#7a5236';
  const torso = P(110, 92, 60, 60, (c) => {
    cel(c, rr(-44, -44, 32, 44, 9), L, { sh: 5, y0: -44, y1: 0, lw: 2.4 }); cel(c, rr(-48, -54, 40, 13, 6), Sa, { sh: 3, y0: -54, y1: -41 }); line(c, new Path2D('M-40 -54 L-40 -41 M-16 -54 L-16 -41'), Cu, 3); cel(c, rr(-39, -28, 21, 16, 4), Cu, { lw: 1.8, sh: 2 }); cel(c, circ(-28, -20, 4), G, { lw: 1.3, sh: 1 }); // zaino più grande di lei
    cel(c, blob([[-13, 6], [-14, -14], [-17, -34], [0, -43], [17, -34], [14, -14], [13, 6]]), T, { sh: 4, y0: -43, y1: 8 }); cel(c, blob([[-17, -34], [0, -43], [17, -34], [14, -27], [0, -33], [-14, -27]]), Sa, { lw: 1.8, sh: 2 });
    // il congegno: una clessidra tonda, la sabbia fa luce
    cel(c, circ(2, -18, 13), Cu, { metal: true, sh: 2.6, y0: -31, y1: -5 }); c.fillStyle = '#12303a'; c.fill(circ(2, -18, 10)); glow(c, 2, -18, 18, G, 0.6); c.fillStyle = G; c.fill(poly([[-3, -25], [7, -25], [2, -18]])); c.fill(poly([[2, -18], [7.500, -11], [-3.5, -11]])); line(c, poly([[-4, -26], [8, -26], [-4, -10], [8, -10]]), '#fff6dc', 1.6); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.fillStyle = G; c.fill(circ(2 + Math.cos(a) * 11.6, -18 + Math.sin(a) * 11.6, 1.1)); }
    cel(c, blob([[-15, 0], [0, 4], [15, 0], [16, 8], [0, 12], [-16, 8]]), L, { sh: 2 }); for (const [x, k] of [[-11, Tq], [-3, G], [5, Cu], [12, Tq]] as const) { cel(c, rr(x - 3, 2, 6, 12, 3), k, { lw: 1.5, sh: 1.2, y0: 2, y1: 14 }); cel(c, rr(x - 3.4, 1, 6.8, 3.4, 1), Cu, { lw: 1.1, sh: 0.6 }); }
  });
  const head = P(108, 104, 54, 74, (c) => {
    for (const [x, s] of [[-17, 1], [-7, 0.8]] as const) { cel(c, blob([[x, -12], [x - 9, -4], [x - 14 * s, 14], [x - 7, 22 * s], [x - 2, 12], [x + 4, -4]], 0.8), H, { sh: 3, y0: -12, y1: 22 }); cel(c, rr(x - 6, -8, 9, 5, 2), T, { lw: 1.4, sh: 0.8 }); } // due codini bassi
    c.save(); c.translate(1, 0); c.scale(1.24, 1.24); visage(c, K, { brow: H, iris: T, mouth: 'M4 -5 Q8 -1 11.6 -5.6' }); c.fillStyle = rgba(Cu, 0.5); for (const x of [3, 6, 12]) c.fill(circ(x, -9, 0.8)); c.restore();
    // casco con visiera a goccia
    cel(c, blob([[-19, -10], [-23, -30], [-14, -50], [4, -58], [18, -48], [21, -36], [8, -36], [-4, -28], [-8, -10], [-12, -4]], 0.9), Cu, { metal: true, sh: 5, y0: -58, y1: -4, lw: 2.6 }); cel(c, circ(-13, -22, 7), G, { metal: true, lw: 1.8, sh: 1.6, y0: -29, y1: -15 }); cel(c, circ(-13, -22, 3), T, { lw: 1.2, sh: 0.8 });
    const v = blob([[-6, -36], [10, -42], [25, -36], [24, -27], [10, -26], [-3, -28]], 0.9); c.fillStyle = rgba(Tq, 0.55); c.fill(v); line(c, v, INK, 2.2); shine(c, 6, -36, 7, 2, 0.8, -0.15); line(c, new Path2D('M2 -57 Q8 -68 18 -66'), INK, 4); line(c, new Path2D('M2 -57 Q8 -68 18 -66'), Cu, 1.9); cel(c, circ(19, -66, 4), Tq, { lw: 1.5, sh: 1 });
  });
  const hand = (len: number) => P(len + 40, 36, 24, 18, (c) => { cel(c, rr(-18, -2.6, len * 0.62 + 18, 5.2, 2.6), Cu, { metal: true, lw: 1.8, sh: 1, y0: -3, y1: 3 }); cel(c, circ(len * 0.42, 0, 8), G, { metal: true, lw: 1.8, sh: 1.6, y0: -8, y1: 8 }); c.fillStyle = '#12303a'; c.fill(circ(len * 0.42, 0, 3.6)); cel(c, poly([[len * 0.58, -10], [len, 0], [len * 0.58, 10], [len * 0.66, 0]]), G, { metal: true, sh: 1.8, y0: -10, y1: 10 }); });
  const l = limbs({ a: Sa, b: T, hand: L, aw: 13, al: 17, lw: 15, ll: 18, boot: L, cuff: (c, d) => cel(c, rr(-9, 5, 18, 11, 4), d ? fade(Cu) : Cu, { metal: true, lw: 1.7, sh: 1.4, y0: 5, y1: 16 }), knee: (c, d) => cel(c, circ(1, 0, 6.4), d ? fade(Cu) : Cu, { metal: true, lw: 1.6, sh: 1.2, y0: -6, y1: 6 }) });
  return humanoid('b9', 140, { hip: 44, torso: 43, shX: 16, shY: 34, arm: 17, leg: 19, hipX: 7, headY: -43 }, { torso, head, ...l }, { b1: hand(104), b2: hand(54) }, [{ n: 'weapon', p: 'armN2', x: 0, y: 20, part: 'b1', z: 52 }, { n: 'weapon2', p: 'armF2', x: 0, y: 20, part: 'b2', z: 5 }]);
}

// 11 — Voragha, la Sovrana del Vuoto: maschera d'osso con una sola fenditura, corona di piastre, sette pezzi di mondi alle spalle.
function voragha(): RigDef {
  const N = '#1a1428', A = '#6d4b7e', Bz = '#80603c', O = '#ece2d4', V = '#d58bff';
  const mane = P(440, 420, 220, 220, (c) => { // sette pezzi di mondi diversi in un arco incompleto
    const cols = ['#5f6f86', '#8a5a44', '#4f6a5e', '#8b8478', '#8c7a4e', '#4a5a6e', '#6e4a44'], rn = rng(7);
    line(c, (() => { const p = new Path2D(); p.arc(0, 0, 168, -2.9, 0.12); return p; })(), rgba(V, 0.3), 2.4);
    cols.forEach((k, i) => { const a = -2.9 + i * 0.5, x = Math.cos(a) * 168, y = Math.sin(a) * 168, r = 27 - (i % 3) * 4; c.save(); c.translate(x, y); c.rotate(a); const p: [number, number][] = Array.from({ length: 8 }, (_, j) => { const q = (j / 8) * TAU, d = r * (0.72 + rn() * 0.42); return [Math.cos(q) * d, Math.sin(q) * d]; }); cel(c, poly(p), k, { sh: 6, y0: -r, y1: r, lw: 3 }); neon(c, i % 2 ? circ(0, 0, 9) : poly([[0, -10], [9, 6], [-9, 6]]), V, 2, 5); line(c, new Path2D(`M0 -4 L0 4 M${i % 2 ? '-4 0 L4 0' : '-3 1 L3 1'}`), V, 1.7); c.restore(); });
  });
  const torso = P(300, 330, 150, 250, (c) => {
    // manto di piastre che si perde nel buio
    cel(c, blob([[-54, -40], [-76, 10], [-96, 64], [-60, 50], [-38, 74], [-8, 56], [18, 76], [44, 52], [84, 66], [70, 12], [50, -40]], 0.7), N, { sh: 9, y0: -40, y1: 76, light: A, lw: 3.2 }); for (const [x, y] of [[-70, 38], [-30, 48], [10, 46], [48, 38]]) line(c, new Path2D(`M${x * 0.6} -20 L${x} ${y}`), rgba(V, 0.35), 2);
    cel(c, blob([[-60, 4], [-84, -60], [-96, -110], [-40, -136], [44, -136], [100, -108], [86, -56], [58, 4]], 0.7), A, { sh: 11, y0: -136, y1: 6, lw: 3.4 });
    for (let i = 0; i < 4; i++) cel(c, blob([[-58 + i * 6, -100 + i * 26], [0, -86 + i * 26], [60 - i * 6, -100 + i * 26], [54 - i * 6, -80 + i * 26], [0, -64 + i * 26], [-52 + i * 6, -80 + i * 26]], 0.7), i % 2 ? Bz : mix(A, N, 0.45), { sh: 5, lw: 2.6, metal: i % 2 === 1, y0: -100 + i * 26, y1: -62 + i * 26 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cel(c, blob([[s * (62 - i * 4), -136 + i * 18], [s * (112 - i * 5), -128 + i * 20], [s * (122 - i * 9), -98 + i * 20], [s * (72 - i * 4), -108 + i * 18]], 0.7), i === 1 ? Bz : A, { sh: 5, lw: 2.8, metal: i === 1, y0: -138, y1: -60 });
    glow(c, 2, -58, 46, V, 0.55); c.fillStyle = '#07030f'; c.fill(circ(2, -58, 15)); line(c, circ(2, -58, 15), V, 2.4);
    // corona di piastre curve, poi la maschera d'osso
    for (const [a, h] of [[-1.05, 46], [-0.62, 60], [-0.2, 70], [0.2, 70], [0.62, 60], [1.05, 46]] as const) { c.save(); c.translate(8, -176); c.rotate(a); cel(c, blob([[-10, -16], [-7, -h * 0.72], [9, -h - 6], [8, -h * 0.55], [11, -14]], 0.8), Bz, { metal: true, sh: 4, lw: 2.8, y0: -h, y1: -14 }); c.restore(); }
    cel(c, blob([[-22, -138], [-34, -172], [-26, -206], [8, -220], [42, -206], [48, -172], [34, -138], [8, -124]]), N, { sh: 5, lw: 3, light: A }); cel(c, blob([[-14, -142], [-22, -172], [-14, -200], [12, -210], [36, -198], [41, -172], [32, -144], [12, -126]], 0.9), O, { sh: 7, dark: '#8a7396', y0: -210, y1: -126, lw: 2.8 }); line(c, new Path2D('M-10 -166 Q-2 -160 4 -162 M22 -162 Q30 -160 37 -167'), rgba('#6b5578', 0.6), 2);
    c.fillStyle = INK; c.fill(blob([[12, -200], [17, -172], [12, -138], [7, -172]]));
  });
  const jaw = P(60, 110, 30, 55, (c) => { glow(c, 0, 0, 28, V, 0.9); c.fillStyle = V; c.fill(blob([[0, -30], [3.6, 0], [0, 31], [-3.6, 0]])); c.fillStyle = '#fff'; c.fill(blob([[0, -24], [1.9, 0], [0, 25], [-1.9, 0]])); });
  const hand = (dim: boolean) => P(130, 170, 65, 40, (c) => { const f = (s: string) => (dim ? fade(s) : s); cel(c, blob([[-20, -30], [20, -30], [30, 6], [27, 44], [-27, 44], [-30, 6]], 0.7), f(A), { sh: 6, lw: 3, y0: -30, y1: 44 }); for (const y of [-12, 14]) cel(c, blob([[-30, y], [0, y + 7], [30, y], [30, y + 11], [0, y + 18], [-30, y + 11]], 0.7), f(Bz), { metal: true, sh: 2.4, lw: 2, y0: y, y1: y + 18 }); cel(c, blob([[-26, 42], [26, 42], [32, 64], [18, 80], [-18, 80], [-32, 64]]), f(N), { sh: 4, light: f(A), lw: 2.8, y0: 42, y1: 80 }); for (const [x, len, r] of [[-20, 34, 0.18], [-7, 42, 0.05], [7, 42, -0.05], [20, 34, -0.18]] as const) { c.save(); c.translate(x, 74); c.rotate(r); cel(c, poly([[-7, 0], [7, 0], [5, len * 0.6], [1, len], [-4.600, len * 0.6]]), f(O), { sh: 2.4, lw: 2.2, dark: f('#8a7396'), y0: 0, y1: len }); c.restore(); } if (!dim) glow(c, 0, 62, 26, V, 0.6); });
  return { id: 'b10', height: 200, parts: { mane, torso, jaw, handN: hand(false), handF: hand(true) }, bones: [
    { n: 'hips', x: 0, y: -46, z: 0 }, { n: 'mane', p: 'hips', x: 4, y: -120, part: 'mane', z: 1 }, { n: 'torso', p: 'hips', x: 0, y: 6, part: 'torso', z: 10 }, { n: 'jaw', p: 'torso', x: 12, y: -169, part: 'jaw', z: 12 },
    { n: 'armF1', p: 'hips', x: 112, y: -64, part: 'handF', z: 5 }, { n: 'armN1', p: 'hips', x: -112, y: -54, part: 'handN', z: 30 }] };
}

// 12 — Aurexion, il Sole delle Dodici Voci: armatura d'avorio incrinata, elmo muto, un'aureola in dodici pezzi che non vanno d'accordo.
function aurexion(): RigDef {
  const I = '#f3ead6', G = '#e2bf6e', D = '#a58a58', cr = ['#5aa8ff', '#ff5a4d', '#5fd68a', '#b678ff', '#ffb74a'];
  const crack = (c: Ctx, k: number, d: string) => neon(c, new Path2D(d), cr[k], 1.7, 5);
  const torso = P(130, 170, 62, 66, (c) => {
    cel(c, blob([[-15, -6], [16, -6], [28, 34], [36, 78], [16, 66], [4, 86], [-10, 68], [-30, 82], [-34, 40]], 0.6), I, { sh: 7, dark: D, y0: -6, y1: 86 }); cel(c, poly([[-6, -6], [10, -6], [15, 40], [4, 74], [-8, 44]]), G, { metal: true, sh: 3, lw: 2, y0: -6, y1: 74 }); line(c, new Path2D('M-14 2 L-24 66 M17 2 L27 62'), rgba(D, 0.7), 1.7);
    cel(c, blob([[-15, 2], [-22, -24], [-24, -42], [0, -52], [25, -42], [22, -22], [16, 2]]), I, { sh: 6, dark: D, y0: -52, y1: 4 }); cel(c, blob([[-14, -40], [1, -46], [17, -40], [12, -20], [2, -12], [-9, -20]], 0.7), G, { metal: true, sh: 3, lw: 2, y0: -46, y1: -12 });
    cel(c, poly([[-42, -46], [-16, -54], [-14, -34], [-30, -24], [-44, -32]]), I, { sh: 4, dark: D, lw: 2.6, y0: -54, y1: -24 }); cel(c, blob([[17, -52], [40, -50], [38, -32], [20, -34]], 0.6), G, { metal: true, sh: 3, lw: 2.4, y0: -52, y1: -32 }); // spalle diverse
    glow(c, 2, -30, 24, '#ffffff', 0.7); c.fillStyle = '#fff'; c.fill(circ(2, -30, 5));
    crack(c, 0, 'M2 -30 L-8 -38 L-6 -46 L-14 -50'); crack(c, 1, 'M2 -30 L14 -36 L18 -46'); crack(c, 2, 'M2 -30 L-6 -20 L-16 -18 L-18 -4'); crack(c, 3, 'M2 -30 L10 -16 L8 -4 L18 10 L14 26'); crack(c, 4, 'M-12 14 L-20 28 L-15 40 L-24 54');
  });
  const head = P(64, 84, 32, 62, (c) => { cel(c, blob([[-13, 3], [-17, -16], [-12, -38], [2, -46], [15, -38], [18, -16], [12, 2], [2, 7]]), I, { sh: 4.6, dark: D, y0: -46, y1: 6, lw: 2.6 }); cel(c, poly([[1, -54], [6, -40], [4, -30], [0, -30], [-3, -40]]), G, { metal: true, lw: 1.8, sh: 1.4, y0: -54, y1: -30 }); c.fillStyle = INK; c.fill(blob([[6, -32], [8.6, -16], [6, 0], [3.400, -16]])); glow(c, 6, -16, 17, '#ffffff', 0.9); c.fillStyle = '#fff'; c.fill(blob([[6, -29], [7.400, -16], [6, -3], [4.6, -16]])); crack(c, 1, 'M-14 -20 L-8 -24 L-9 -31 L-3 -36'); crack(c, 3, 'M15 -8 L11 -12 L14 -20'); });
  // dodici segmenti, dodici materie: ognuno ricorda un custode
  const crown = P(210, 210, 105, 105, (c) => { const cols = ['#ffb765', '#bfe6ff', '#c2603a', '#8ff5ff', '#8a92ff', '#ff5fae', '#ffd98a', '#8a5a9c', '#9cc3d6', '#7ff0e6', '#d58bff', '#ffffff']; cols.forEach((k, i) => { const a0 = (i / 12) * TAU + 0.05, a1 = ((i + 1) / 12) * TAU - 0.05, r0 = 70 - (i % 2) * 3, r1 = 84 + (i % 3) * 5, am = (a0 + a1) / 2, p = new Path2D(); if (i % 4 === 1) { [[a0, r0], [am, r1 + 8], [a1, r0], [am, r0 - 4]].forEach(([a, r], j) => (j ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r))); p.closePath(); } else { p.arc(0, 0, r1, a0, a1); p.arc(0, 0, r0, a1, a0, true); p.closePath(); } cel(c, p, k, { sh: 3.4, lw: 2.4, metal: i % 3 === 0, y0: -90, y1: 90 }); const x = Math.cos(am) * 77, y = Math.sin(am) * 77; if (i % 3 === 1) line(c, new Path2D(`M${Math.cos(a0 + 0.1) * 77} ${Math.sin(a0 + 0.1) * 77} L${Math.cos(a1 - 0.1) * 77} ${Math.sin(a1 - 0.1) * 77}`), rgba(INK, 0.45), 1.8); if (i % 3 === 2) { c.fillStyle = rgba(INK, 0.5); c.fill(circ(x, y, 3)); } glow(c, x, y, 18, k, 0.4); }); });
  const lama = P(150, 44, 20, 22, (c) => { cel(c, rr(-16, -3, 26, 6, 3), G, { metal: true, sh: 1.4, y0: -3, y1: 3 }); glow(c, 64, 0, 42, '#fff3c0', 0.4); cel(c, poly([[10, -8], [44, -12], [58, -5], [122, 0], [52, 6], [40, 13], [10, 8]]), '#fffaf0', { sh: 2.6, dark: G, y0: -12, y1: 13 }); crack(c, 0, 'M16 0 L34 -5 L48 1'); crack(c, 1, 'M48 1 L66 -2 L84 1'); crack(c, 3, 'M30 7 L42 4'); });
  const l = limbs({ a: I, b: G, hand: I, aw: 13, al: 21, legs: false, cuff: (c, d) => { if (!d) crack(c, 4, 'M-3 2 L2 9 L-2 16'); } });
  return humanoid('b11', 160, { hip: 82, torso: 48, shX: 20, shY: 40, arm: 21, leg: 1, hipX: 1, headY: -48 }, { torso, head, ...l }, { crown, lama }, [{ n: 'crown', p: 'torso', x: 0, y: -56, part: 'crown', z: 1 }, { n: 'weapon', p: 'armN2', x: 0, y: 26, part: 'lama', z: 52 }]);
}

const MAKERS = [aurelia, brontar, gravorn, vittoria, ilarion, lumina, asteria, velmira, mordek, ticera, voragha, aurexion];
const cache = new Map<number, RigDef>();
export function bossDef(i: number): RigDef { let d = cache.get(i); if (!d) { d = MAKERS[i](); cache.set(i, d); } return d; }
export type { Part };
