import { mix, rgba, TAU } from '../core/math';
import { blob, cel, circ, glow, limb, line, neon, part, poly, rr, shine, type Ctx, type Part, INK } from './paint';
import { humanoid } from './humanoid';
import type { RigDef } from './rig';
import { SKINS, type Skin } from '../data/skins';

const fade = (c: string) => mix(c, '#120a22', 0.45);

/** La corona spezzata: dodici fiamme, una per ogni sole rubato. */
export function drawHalo(c: Ctx, s: Skin, flames: string[], R = 21) {
  c.save(); c.rotate(-0.35);
  const ring = new Path2D(); ring.arc(0, 0, R, 0.5, TAU - 0.18); ring.arc(0, 0, R - 5, TAU - 0.24, 0.6, true); ring.closePath();
  if (s.halo === 'gear') for (let i = 0; i < 16; i++) { c.save(); c.rotate((i / 16) * TAU); cel(c, rr(-2.4, -R - 4, 4.8, 6, 1), s.trim, { lw: 1.6, sh: 1 }); c.restore(); }
  if (s.halo === 'petals') for (let i = 0; i < 12; i++) { c.save(); c.rotate((i / 12) * TAU); cel(c, blob([[-3.4, -R], [0, -R - 10], [3.4, -R]]), s.trim, { lw: 1.5, sh: 1.4 }); c.restore(); }
  if (s.halo === 'thorns') for (let i = 0; i < 14; i++) { c.save(); c.rotate((i / 14) * TAU); cel(c, poly([[-2.6, -R + 1], [3 + (i % 3) * 2, -R - 8 - (i % 2) * 4], [2.6, -R + 1]]), s.trim, { lw: 1.4, sh: 1 }); c.restore(); }
  if (s.halo === 'rays') for (let i = 0; i < 12; i++) { c.save(); c.rotate((i / 12) * TAU); cel(c, poly([[-2.2, -R], [0, -R - (i % 2 ? 8 : 13)], [2.2, -R]]), s.trim, { lw: 1.4, sh: 1 }); c.restore(); }
  cel(c, ring, s.trim, { lw: 1.8, metal: true, sh: 1.6, y0: -24, y1: 24 });
  for (let i = 0; i < 12; i++) {
    c.save(); c.rotate(0.62 + (i / 12) * (TAU - 0.55)); c.translate(0, -R + 2.5);
    const col = flames[i];
    if (col) { glow(c, 0, -5, 11, col, 0.8); c.fillStyle = col; c.fill(blob([[-2.8, 1], [-1.6, -4], [0.6, -10], [2, -4], [2.8, 1], [0, 3]])); c.fillStyle = '#fff8e2'; c.fill(circ(0, -0.8, 1.5, 2.4)); }
    else { c.fillStyle = INK; c.fill(circ(0, 0, 1.5)); if (s.halo === 'moons') { c.fillStyle = s.mask === '#1d2440' ? '#e6f3ff' : s.trim; c.fill(circ(0, -6, 2.6)); } }
    c.restore();
  }
  c.restore();
}
function gauntlet(s: Skin, dim: boolean): Part {
  const A = dim ? fade(s.armor) : s.armor, M = dim ? fade(s.trim) : s.trim;
  return part(30, 38, 15, 7, (c) => {
    cel(c, blob([[-5.4, -2], [0, -5], [5.4, -2], [7.4, 7], [5.6, 16], [-5.6, 16], [-7, 6]]), A, { sh: 2.6, y0: -6, y1: 18 });
    cel(c, poly([[-7.6, 1], [7.8, 1], [6.6, 5.4], [-6.8, 5.4]]), M, { lw: 1.6, sh: 1, metal: true, y0: 0, y1: 7 });
    if (!dim) neon(c, poly([[0, 7.5], [2.4, 10.5], [0, 13.5], [-2.4, 10.5]]), s.glow, 1.2, 3);
    cel(c, blob([[-5, 15], [5, 15], [6.4, 20], [4, 26], [-1.5, 26.5], [-5.4, 22]]), mix(A, '#0c0616', 0.3), { sh: 2, y0: 12, y1: 28 });
    line(c, poly([[1.5, 20], [3.4, 25]], false), INK, 1); line(c, poly([[-1.6, 20.5], [-0.6, 25.6]], false), INK, 1);
  });
}
export function heroDef(skinId = 'eclisse', flames: string[] = [], tag = ''): RigDef {
  const s = SKINS.find((k) => k.id === skinId) ?? SKINS[0], A = s.armor, D = fade(A);
  const torso = part(56, 60, 28, 46, (c) => {
    // vita e corazza
    cel(c, blob([[-8, -12], [8, -12], [9.5, 0], [8, 6], [-8, 6], [-9.5, 0]]), mix(A, '#0d0718', 0.4), { sh: 2 });
    cel(c, blob([[-17, -32], [0, -36], [17.5, -32], [18.5, -23], [11, -10], [0, -6], [-11, -10], [-18.5, -23]]), A, { sh: 3.6, y0: -36, y1: -4 });
    line(c, blob([[-12.5, -30], [0, -32.5], [13, -30], [13.5, -22], [0, -10], [-13.5, -22]]), rgba(s.trim, 0.85), 1.1);
    // orbite incise
    c.save(); c.translate(1.5, -21); c.rotate(-0.4); line(c, circ(0, 0, 10.5, 4), rgba(s.trim, 0.7), 0.9); c.rotate(1.3); line(c, circ(0, 0, 10.5, 4), rgba(s.trim, 0.5), 0.8); c.restore();
    // nucleo: disco nero con corona di luce
    glow(c, 1.5, -21, 13, s.glow, 0.8); c.fillStyle = s.glow; c.fill(circ(1.5, -21, 5.8)); c.fillStyle = '#fff6df'; c.fill(circ(1.9, -21.2, 5)); c.fillStyle = '#12081f'; c.fill(circ(1.1, -20.8, 4.6));
    // cintura
    cel(c, blob([[-10, -4], [0, -2.5], [10, -4], [10.5, 1.5], [0, 3.6], [-10.5, 1.5]]), s.trim, { metal: true, lw: 1.8, sh: 1.2, y0: -5, y1: 4 });
    cel(c, circ(2, 0.4, 3.6), s.mask, { lw: 1.4, sh: 1 });
  });
  const head = part(64, 66, 32, 48, (c) => {
    // la testa è un'eclissi: disco nero, corona di luce, lingue solari
    glow(c, -1, -15, 26, s.glow, 0.75);
    for (let i = 0; i < 9; i++) { c.save(); c.translate(-1, -15); c.rotate(-2.5 + i * 0.36); c.fillStyle = i % 2 ? s.hem : s.glow; c.fill(blob([[-3.4, -13], [i % 2 ? -4 : 3, -19 - (i % 3) * 2.6], [3.4, -13]])); c.restore(); }
    c.fillStyle = s.glow; c.fill(circ(-1, -15, 19.6)); c.fillStyle = '#fff6df'; c.fill(circ(-0.7, -15.2, 18.4));
    // cappuccio del re stregone: l'eclissi resta dietro, come un alone
    cel(c, blob([[-13, 4], [-18.6, -8], [-16.6, -24], [-8, -33.5], [4, -33], [12.6, -27], [16.4, -16], [14.4, -3], [8, 5], [-4, 7]], 0.8), s.cloth, { sh: 3, rim: s.hem, light: mix(s.cloth, '#ffffff', 0.25), y0: -34, y1: 6 });
    line(c, new Path2D('M-11 -27 Q-5.5 -13 -9.5 2'), rgba(s.hem, 0.8), 1.2); line(c, new Path2D('M-15.2 -19 Q-12 -9 -13.6 0'), rgba(s.hem, 0.45), 0.9);
    cel(c, blob([[-3.2, -27.5], [6, -30], [13.6, -23.4], [15.2, -12.6], [11.6, -1.5], [4.6, 4.6], [-2.6, -1.2], [-6, -12.6]]), '#140a24', { sh: 2, lw: 1.4, light: '#2b1b46', y0: -30, y1: 5 });
    // maschera di porcellana, liscia, asimmetrica
    cel(c, blob([[-4, -26.5], [5, -29.5], [13, -23], [14.4, -12.5], [11, -2], [5, 4], [-1.4, -1.6], [-4.8, -12]]), s.mask, { sh: 2.6, dark: mix(s.mask, '#7a5a8a', 0.55), light: '#ffffff', y0: -30, y1: 5, rim: '#ffffff' });
    line(c, new Path2D('M1 -28 L3 -23.5 L0.6 -20.5 L2.4 -17.5'), s.trim, 1.3);
    c.save(); c.translate(7.6, -13.5); c.rotate(-0.16);
    const m = new Path2D(); m.arc(0, 0, 6.4, -2.2, 1.05); m.arc(-2.6, 0.3, 5.9, 0.92, -1.95, true); m.closePath(); c.fillStyle = '#1a0d28'; c.fill(m); line(c, m, '#1a0d28', 1.4); c.restore();
    shine(c, 2.6, -24, 2.4, 1.1, 0.85, -0.5);
  });
  const eye = part(34, 34, 17, 17, (c) => {
    const m = new Path2D(); m.arc(0, 0, 5.8, -2.0, 0.86); m.arc(-2.3, 0.3, 5.7, 0.78, -1.8, true); m.closePath();
    glow(c, 3, -1, 13, '#ffffff', 0.6); c.fillStyle = '#ffffff'; c.fill(m);
  });
  const collar = part(60, 44, 30, 38, (c) => {
    cel(c, blob([[-15, 3], [-22, -14], [-20, -30], [-12, -21], [0, -14], [11, -22], [18, -27], [18.5, -12], [13, 3]], 0.7), s.cloth, { sh: 3, rim: s.hem, y0: -32, y1: 4 });
    line(c, new Path2D('M-19.6 -28 L-20 -13 L-14 1'), s.hem, 1.4);
  });
  const pauldron = part(44, 40, 22, 20, (c) => {
    for (let i = 0; i < 7; i++) { c.save(); c.rotate(-0.4 + i * 0.5); cel(c, poly([[-3.6, 6], [0, i % 2 ? 15 : 20], [3.6, 6]]), s.trim, { lw: 1.5, sh: 1, metal: true, y0: 4, y1: 18 }); c.restore(); }
    if (flames.filter(Boolean).length >= 6) for (const [x, y] of [[-9, -7], [0, -12], [9, -7]]) cel(c, poly([[x - 3, y + 4], [x * 1.5, y - 9], [x + 3, y + 4]]), s.trim, { lw: 1.5, sh: 1, metal: true, y0: -20, y1: 0 }); cel(c, circ(0, 0, 10.5, 9.6), mix(A, s.trim, 0.12), { sh: 3.4, y0: -11, y1: 11 }); line(c, circ(0, 0, 7.2, 6.4), s.trim, 1.2); shine(c, -3, -4.6, 3, 1.5, 0.55);
  });
  const up = (col: string) => part(20, 30, 10, 7, (c) => cel(c, limb(16, 11, 9), col, { sh: 2.2, y0: -4, y1: 20 }));
  const thigh = (col: string) => part(26, 40, 13, 9, (c) => cel(c, limb(23, 14, 10), col, { sh: 2.6, y0: -5, y1: 24 }));
  const shin = (col: string, tr: string) => part(34, 42, 14, 7, (c) => {
    cel(c, blob([[-5, -2], [0, -4], [5, -2], [6.4, 7], [5, 20], [-5.4, 20], [-6.8, 7]]), col, { sh: 2.6, y0: -4, y1: 20 });
    cel(c, blob([[-6.4, 18], [4, 18], [9, 21], [13.6, 25.6], [-6.8, 25.8]], 0.7), mix(col, '#0c0616', 0.25), { sh: 1.8, y0: 14, y1: 24 });
    cel(c, blob([[-3.6, -4], [4.6, -4.4], [6.4, 1], [1, 6], [-4.4, 2]]), tr, { lw: 1.6, sh: 1.2, metal: true, y0: -5, y1: 6 });
  });
  const tabard = part(36, 46, 18, 6, (c) => {
    cel(c, blob([[-9, -2], [9, -2], [11, 12], [8, 26], [3, 31], [0, 27], [-5, 32], [-10, 22], [-10.5, 10]], 0.8), s.cloth, { sh: 3, rim: s.hem, y0: -4, y1: 34 });
    line(c, new Path2D('M0 1 L0 23'), s.hem, 1.1); neon(c, circ(0, 11, 3.4), s.hem, 1, 2);
  });
  const tier = Math.floor(flames.filter(Boolean).length / 3);
  // Ogni tre soli rubati il corredo cresce: orbita esterna, raggi, lune prigioniere.
  const halo = part(150, 150, 75, 75, (c) => {
    if (tier > 1) for (let i = 0; i < 24; i++) { c.save(); c.rotate((i / 24) * TAU); c.fillStyle = rgba(i % 2 ? s.hem : s.glow, 0.75); c.fill(poly([[-1.7, -35], [0, -(i % 2 ? 42 : 40 + tier * 5)], [1.7, -35]])); c.restore(); }
    if (tier > 0) { line(c, circ(0, 0, 36), INK, 3.6); line(c, circ(0, 0, 36), s.trim, 1.9); for (let i = 0; i < tier * 3; i++) { const a = -1.57 + ((i - (tier * 3 - 1) / 2) * 0.42), x = Math.cos(a) * 36, y = Math.sin(a) * 36; cel(c, circ(x, y, 4), '#1b1030', { lw: 1.4, sh: 1.2, light: s.glow, rim: s.hem }); } }
    drawHalo(c, s, flames, 27);
  });
  const core = part(44, 44, 22, 22, (c) => glow(c, 0, 0, 20, '#ffffff', 0.9), 1);
  const def = humanoid('hero-' + s.id + tag, 100, { hip: 48, torso: 33, shX: 16, shY: 28, arm: 15, leg: 22, hipX: 5.5, headX: 2, headY: -34 }, {
    torso, head, arm1: up(mix(A, '#0d0718', 0.25)), arm2: gauntlet(s, false), farm1: up(D), farm2: gauntlet(s, true),
    leg1: thigh(mix(A, '#0d0718', 0.2)), leg2: shin(A, s.trim), fleg1: thigh(D), fleg2: shin(D, fade(s.trim)),
  }, { eye, collar, pauldron, tabard, halo, core }, [
    { n: 'halo', p: 'torso', x: -1, y: -50, part: 'halo', z: 1 },
    { n: 'collar', p: 'torso', x: 0, y: -28, part: 'collar', z: 31 },
    { n: 'eye', p: 'head', x: 7.6, y: -13.5, part: 'eye', z: 41, add: true, r: -0.16 },
    { n: 'tabard', p: 'hips', x: 0, y: 2, part: 'tabard', z: 29 },
    { n: 'pauldron', p: 'torso', x: -17, y: -30, part: 'pauldron', z: 55 },
    { n: 'core', p: 'torso', x: 1.5, y: -21, part: 'core', z: 32, add: true, a: 0.35 },
  ]);
  return def;
}
