import { mix, rgba, TAU } from '../core/math';
import { blob, cel, circ, glow, limb, line, neon, part, poly, rr, shine, type Ctx, type Part, INK } from './paint';
import { humanoid } from './humanoid';
import type { RigDef } from './rig';
import { SKINS, type Skin } from '../data/skins';

const fade = (c: string) => mix(c, '#120a22', 0.45);

/** Le schegge di luce che girano intorno al sovrano: una per ogni sole preso, spente finché mancano. */
export function drawHalo(c: Ctx, s: Skin, flames: string[], R = 21) {
  for (let i = 0; i < 12; i++) {
    c.save(); c.rotate((i / 12) * TAU); c.translate(0, -R - (i % 2) * 2.6); c.rotate(0.22 * (i % 2 ? 1 : -1)); const col = flames[i], h = 6.5 + (i % 3) * 1.4;
    const p = poly([[-2.7, 1.4], [0.6, -h], [2.8, 0.4], [-0.4, 5.4]]);
    if (col) { glow(c, 0, 0, 11, col, 0.75); cel(c, p, col, { lw: 1.4, sh: 1.2, light: '#ffffff', y0: -h, y1: 5 }); line(c, new Path2D(`M0.4 ${-h * 0.6} L-0.3 3`), 'rgba(255,255,255,.85)', 0.9); }
    else { c.fillStyle = rgba(s.armor, 0.9); c.fill(p); line(c, p, INK, 1.2); }
    c.restore();
  }
}
/** Corona di lame sottili, spezzate e piegate all'indietro. Ogni aspetto ha la sua forma di lama. */
function crownBlades(c: Ctx, s: Skin, tier: number) {
  const n = 6; for (let i = 0; i < n; i++) {
    const u = i / (n - 1), x = 9.5 - u * 22, y = -27.5 - Math.sin(u * 2.6) * 4.4, h = [10, 17, 12, 21, 15, 19][i] + tier * 1.5, r = 0.02 - u * 1.28; c.save(); c.translate(x, y); c.rotate(r); c.scale(0.86, 1);
    const p = s.halo === 'gear' ? poly([[-3, 2], [-3, -h * 0.6], [-1.4, -h * 0.6], [-1.4, -h], [2, -h], [2, -h * 0.6], [3.2, -h * 0.6], [3, 2]]) : s.halo === 'petals' ? blob([[-2.4, 2], [-3.6, -h * 0.5], [-0.6, -h * 0.66], [-1.4, -h], [2.4, -h * 0.8], [3.6, -h * 0.4], [2.6, 2]]) : s.halo === 'thorns' ? poly([[-2.6, 2], [-1.4, -h * 0.4], [-4.6, -h * 0.56], [-0.6, -h * 0.66], [2, -h * 1.12], [2.6, 2]]) : s.halo === 'moons' ? blob([[-2.4, 2], [-3.4, -h * 0.5], [-0.6, -h], [0.8, -h * 0.94], [-0.4, -h * 0.5], [2.4, 2]]) : s.halo === 'rays' ? poly([[-2.8, 2], [0, -h * 1.15], [2.8, 2]])
      : poly([[-2.8, 2], [-2.4, -h * 0.62], [-3.4, -h * 0.74], [0.2, -h * (i % 2 ? 1 : 0.86)], [1, -h * 0.78], [2.6, -h * 0.7], [2.8, 2]]); // la punta manca: è spezzata
    cel(c, p, s.trim, { metal: true, lw: 1.5, sh: 1.2, y0: -h, y1: 3, light: '#ffe9b8' }); if (i % 2) line(c, new Path2D(`M0.2 0 L0.2 ${-h * 0.55}`), rgba(INK, 0.5), 0.9); c.restore();
  }
}
function gauntlet(s: Skin, dim: boolean): Part {
  const A = dim ? fade(s.armor) : s.armor, M = dim ? fade(s.trim) : s.trim, D = mix(A, '#0a0c18', 0.35);
  return part(34, 44, 17, 7, (c) => {
    cel(c, poly([[-5.6, -3], [5.6, -3], [7.6, 6], [5.4, 15.5], [-5.4, 15.5], [-7.4, 6]]), A, { sh: 2.6, y0: -6, y1: 17 }); cel(c, poly([[-7.6, 3], [0, 6.4], [7.8, 3], [6.8, 8.4], [0, 11.6], [-6.8, 8.4]]), D, { lw: 1.5, sh: 1.2, y0: 2, y1: 12 }); line(c, poly([[-7.4, 3.2], [0, 6.6], [7.6, 3.2]], false), M, 1.2);
    cel(c, rr(-6, 13, 12, 3.6, 1.2), M, { lw: 1.3, sh: 0.8, metal: true, y0: 13, y1: 17 });
    // dita lunghe, a segmenti, con le punte smussate
    for (const [x, len, r] of [[-3.6, 11, 0.1], [-1.2, 13.6, 0.03], [1.4, 13.6, -0.05], [3.8, 11.4, -0.14]] as const) { c.save(); c.translate(x, 19); c.rotate(r); cel(c, blob([[-1.7, 0], [1.7, 0], [1.5, len * 0.6], [0.2, len], [-1.4, len * 0.6]], 0.7), D, { lw: 1.2, sh: 0.8, y0: 0, y1: len }); line(c, new Path2D(`M-1.4 ${len * 0.46} H1.4`), M, 0.8); c.restore(); }
    cel(c, blob([[-5.4, 15.6], [5.4, 15.6], [5.8, 21], [0, 23], [-5.8, 21]]), D, { lw: 1.6, sh: 1.4, y0: 15, y1: 23 }); if (!dim) neon(c, circ(0, 18.8, 1.5), s.glow, 1.1, 3);
  });
}
export function heroDef(skinId = 'eclisse', flames: string[] = [], tag = ''): RigDef {
  const s = SKINS.find((k) => k.id === skinId) ?? SKINS[0], A = s.armor, D = fade(A);
  const N = mix(A, '#0a0c18', 0.45), n12 = flames.filter(Boolean).length, tier = Math.floor(n12 / 3);
  const torso = part(60, 62, 30, 47, (c) => {
    cel(c, poly([[-7.5, -13], [7.5, -13], [9, 0], [7.5, 6], [-7.5, 6], [-9, 0]]), N, { sh: 2, y0: -13, y1: 6 }); for (const y of [-9.5, -5.5]) line(c, new Path2D(`M-8 ${y} L0 ${y + 2.4} L8 ${y}`), rgba(s.trim, 0.6), 0.9);
    // piastre sovrapposte: spalle larghe, vita stretta
    cel(c, poly([[-19.5, -32], [-8, -36.5], [9, -36.5], [20, -32], [19.5, -23], [12, -11.5], [0, -6.5], [-12, -11.5], [-19.5, -23]]), A, { sh: 3.6, y0: -36, y1: -6 });
    for (const k of [-1, 1]) { cel(c, poly([[k * 18.6, -31], [k * 7, -35], [k * 6.6, -28.5], [k * 17.8, -24.6]]), mix(A, '#ffffff', 0.1), { lw: 1.4, sh: 1.6, y0: -35, y1: -24 }); cel(c, poly([[k * 17, -22.6], [k * 10, -20], [k * 5, -9.4], [k * 11.4, -12.4]]), N, { lw: 1.4, sh: 1.2, y0: -23, y1: -9 }); }
    line(c, poly([[-19, -23], [-12, -11.8], [0, -7], [12, -11.8], [19, -23]], false), s.trim, 1.4); line(c, new Path2D('M-15 -28.5 L-10 -30.6 M10.4 -30.6 L15.4 -28.6 M-12.4 -17.6 L-9.4 -13.4 M12.4 -17.6 L9.4 -13.4'), rgba(s.trim, 0.55), 0.9);
    // il sole oscurato: anelli incisi, raggi, un disco nero con il bordo che brucia
    cel(c, circ(1, -21.5, 11), s.trim, { metal: true, lw: 1.7, sh: 1.6, y0: -33, y1: -10 }); cel(c, circ(1, -21.5, 9), N, { lw: 1.1, sh: 1, y0: -31, y1: -12 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; line(c, new Path2D(`M${1 + Math.cos(a) * 7.4} ${-21.5 + Math.sin(a) * 7.4} L${1 + Math.cos(a) * 8.7} ${-21.5 + Math.sin(a) * 8.7}`), s.trim, 0.8); }
    glow(c, 1, -21.5, 13, s.glow, 0.8); c.fillStyle = s.glow; c.fill(circ(1, -21.5, 6.4)); c.fillStyle = '#fff6df'; c.fill(circ(1.5, -21.9, 5.3)); c.fillStyle = '#0b0a16'; c.fill(circ(0.6, -21.2, 5)); line(c, circ(0.6, -21.2, 3), rgba(s.trim, 0.6), 0.7);
    cel(c, poly([[-9.6, -4], [0, -1.8], [9.6, -4], [10, 1.6], [0, 4], [-10, 1.6]]), s.trim, { metal: true, lw: 1.6, sh: 1.2, y0: -5, y1: 4 }); cel(c, poly([[-3.4, -2], [3.4, -2], [2.4, 3.8], [-2.4, 3.8]]), N, { lw: 1.2, sh: 0.8 });
  });
  const head = part(72, 82, 38, 62, (c) => {
    // gorgiera alta, nuca coperta
    cel(c, blob([[-9.5, 4], [-14.5, -9], [-14, -23], [-6, -32], [4, -33], [11, -27], [11, -8], [5, 4]], 0.8), N, { sh: 3, light: mix(A, '#ffffff', 0.25), y0: -33, y1: 5 }); line(c, new Path2D('M-11.5 -24 Q-6 -12 -9 2 M-13.6 -14 Q-9.6 -6 -11 1'), rgba(s.trim, 0.55), 0.9);
    crownBlades(c, s, tier);
    // maschera: metallo liscio, allungata, mento netto, una sola feritoia obliqua
    cel(c, poly([[-4.4, -28.4], [4, -30.6], [11.8, -26.4], [14.2, -19], [13.6, -9.6], [10.4, -1.8], [5.6, 4.6], [1.4, 3.4], [-2.6, -5.4], [-5.4, -14], [-6, -22]]), s.mask, { sh: 3, metal: false, dark: mix(s.mask, '#0b0d1c', 0.62), light: mix(s.mask, '#ffffff', 0.55), y0: -31, y1: 5 });
    line(c, new Path2D('M9.4 -12.6 L8 -6.2 L5.2 -3.4 M-3.400 -13 L1.6 -8.4 L2.4 1.4'), rgba('#0b0d1c', 0.5), 1); line(c, new Path2D('M3.6 -30 L4.6 -24.6'), s.trim, 1.2);
    cel(c, poly([[-7.4, -24.2], [4, -27.4], [13.4, -23.6], [13.8, -20.4], [4, -23.4], [-7.2, -20]]), s.trim, { metal: true, lw: 1.5, sh: 0.9, y0: -28, y1: -20 }); // base della corona
    c.fillStyle = '#0b0a16'; c.fill(poly([[0.6, -17.6], [13.8, -13.8], [13.6, -10.8], [1.2, -14.4]])); shine(c, 0.4, -20, 2.6, 0.9, 0.6, -0.3);
  });
  const eye = part(34, 34, 17, 17, (c) => { glow(c, 0, 0, 13, '#ffffff', 0.7); c.fillStyle = '#ffffff'; c.fill(poly([[-5.4, -2.2], [5.6, 0.9], [5.5, 2.5], [-5, -0.5]])); });
  const collar = part(60, 44, 30, 38, (c) => {
    cel(c, poly([[-16, 3], [-20, -12], [-17.500, -23], [-10, -17], [0, -12.5], [11, -17], [17, -21], [18.5, -11], [14, 3]]), s.cloth, { sh: 3, rim: s.hem, light: mix(s.cloth, '#ffffff', 0.2), y0: -24, y1: 4 });
    line(c, new Path2D('M-17.2 -21.6 L-10 -15.4 L0 -10.8 L11 -15.4 L16.6 -19.4'), s.trim, 1.4); cel(c, circ(-12, -6, 3.4), s.trim, { metal: true, lw: 1.3, sh: 0.8, y0: -9, y1: -3 }); cel(c, circ(13, -6, 3.4), s.trim, { metal: true, lw: 1.3, sh: 0.8, y0: -9, y1: -3 });
  });
  // spallaccio a tre lame geometriche; dopo sei soli prende un quarto dente
  const pauldron = part(50, 44, 26, 22, (c) => {
    c.scale(0.8, 0.8); c.rotate(-0.1);
    const L: [number, number][][] = [[[-13, 12], [-15, 0], [10, -2], [9, 9]], [[-15.5, 4], [-17, -7], [11, -8], [10.5, 1]], [[-13, -4], [-19, -14], [2, -15], [11, -9], [10, -4]]]; for (const [i, q] of L.entries()) { cel(c, poly(q), i === 1 ? mix(A, '#ffffff', 0.08) : A, { lw: 1.8, sh: 2.4, y0: -15, y1: 12 }); line(c, poly([q[0], q[3]], false), s.trim, 1.3); }
    if (n12 >= 6) cel(c, poly([[-15, -12], [-24, -20], [-6, -15]]), s.trim, { metal: true, lw: 1.5, sh: 1, y0: -20, y1: -12 }); shine(c, -3, -10.6, 4, 1.1, 0.4, -0.05);
  });
  const up = (col: string) => part(20, 30, 10, 7, (c) => cel(c, limb(16, 11, 9), col, { sh: 2.2, y0: -4, y1: 20 }));
  const thigh = (col: string) => part(26, 40, 13, 9, (c) => cel(c, limb(23, 14, 10), col, { sh: 2.6, y0: -5, y1: 24 }));
  const shin = (col: string, tr: string) => part(34, 42, 14, 7, (c) => {
    cel(c, blob([[-5, -2], [0, -4], [5, -2], [6.4, 7], [5, 20], [-5.4, 20], [-6.8, 7]]), col, { sh: 2.6, y0: -4, y1: 20 });
    cel(c, blob([[-6.4, 18], [4, 18], [9, 21], [13.6, 25.6], [-6.8, 25.8]], 0.7), mix(col, '#0c0616', 0.25), { sh: 1.8, y0: 14, y1: 24 });
    cel(c, blob([[-3.6, -4], [4.6, -4.4], [6.4, 1], [1, 6], [-4.4, 2]]), tr, { lw: 1.6, sh: 1.2, metal: true, y0: -5, y1: 6 });
  });
  const tabard = part(40, 50, 20, 6, (c) => {
    for (const k of [-1, 1]) { cel(c, poly([[k * 3, -2], [k * 11, -2], [k * 13.500, 12], [k * 8.500, 19], [k * 3.5, 14]]), A, { lw: 1.7, sh: 2, y0: -2, y1: 19 }); line(c, poly([[k * 13, 12], [k * 8.5, 18], [k * 4, 13.4]], false), s.trim, 1.1); }
    cel(c, poly([[-4.6, -2], [4.6, -2], [5.6, 16], [3, 30], [0, 23], [-3.4, 31], [-5.6, 16]]), s.cloth, { sh: 2.4, light: mix(s.cloth, '#ffffff', 0.2), y0: -2, y1: 31 }); line(c, new Path2D('M0 1 L0 20'), s.hem, 1.1); neon(c, circ(0, 9, 2.4), s.hem, 1, 2);
  });
  // Ogni tre soli presi il corredo cresce: archi incisi intorno alle schegge.
  const halo = part(150, 150, 75, 75, (c) => {
    for (let k = 0; k < tier; k++) { const R = 40 + k * 7, a = k * 1.9; for (const [w, col] of [[3.4, INK], [1.7, s.trim]] as const) { const q = new Path2D(); q.arc(0, 0, R, a, a + 2.1); q.moveTo(Math.cos(a + 3.4) * R, Math.sin(a + 3.4) * R); q.arc(0, 0, R, a + 3.4, a + 4.6); line(c, q, col, w); } for (const u of [a, a + 2.1, a + 3.4]) { c.fillStyle = s.glow; c.fill(circ(Math.cos(u) * R, Math.sin(u) * R, 1.7)); } }
    drawHalo(c, s, flames, 30);
  });
  const core = part(44, 44, 22, 22, (c) => glow(c, 0, 0, 20, '#ffffff', 0.9), 1);
  const def = humanoid('hero-' + s.id + tag, 100, { hip: 48, torso: 33, shX: 16, shY: 28, arm: 15, leg: 22, hipX: 5.5, headX: 2, headY: -34 }, {
    torso, head, arm1: up(mix(A, '#0d0718', 0.25)), arm2: gauntlet(s, false), farm1: up(D), farm2: gauntlet(s, true),
    leg1: thigh(mix(A, '#0d0718', 0.2)), leg2: shin(A, s.trim), fleg1: thigh(D), fleg2: shin(D, fade(s.trim)),
  }, { eye, collar, pauldron, tabard, halo, core }, [
    { n: 'halo', p: 'torso', x: -1, y: -50, part: 'halo', z: 1 },
    { n: 'collar', p: 'torso', x: 0, y: -28, part: 'collar', z: 31 },
    { n: 'eye', p: 'head', x: 7.4, y: -14.4, part: 'eye', z: 41, add: true },
    { n: 'tabard', p: 'hips', x: 0, y: 2, part: 'tabard', z: 29 },
    { n: 'pauldron', p: 'torso', x: -18, y: -31, part: 'pauldron', z: 55 },
    { n: 'core', p: 'torso', x: 1, y: -21.5, part: 'core', z: 32, add: true, a: 0.35 },
  ]);
  return def;
}
