import type Phaser from 'phaser';
import { mix, rgba, TAU } from '../core/math';
import { blob, canvas, cel, circ, glow, line, neon, poly, rr, INK, type Ctx } from './paint';
import type { WorldDef } from '../data/worlds';

type D = (c: Ctx) => void;
const star = (n: number, R: number, r: number) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * TAU - Math.PI / 2, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q] as [number, number]; }));
/** Proiettili: tutti puntano a destra; quelli con "tint" si colorano a runtime. */
const SHOTS: Record<string, D> = {
  orb: (c) => { glow(c, 0, 0, 30, '#ffffff', 0.8); c.fillStyle = '#ffffff'; c.fill(circ(0, 0, 9)); },
  lance: (c) => { glow(c, 6, 0, 30, '#ffffff', 0.6); c.fillStyle = '#ffffff'; c.fill(new Path2D('M-34 0 Q-6 -10 32 0 Q-6 10 -34 0 Z')); },
  drum: (c) => { cel(c, circ(0, 0, 21), '#c2486f', { sh: 4, y0: -21, y1: 21 }); cel(c, circ(0, 0, 15), '#fff0d8', { sh: 3 }); c.fillStyle = '#4d4688'; for (let i = 0; i < 3; i++) { c.save(); c.rotate((i / 3) * TAU); c.fill(blob([[0, 0], [4, -5], [2, -11], [-4, -8]])); c.restore(); } },
  rock: (c) => { cel(c, poly([[-22, 6], [-18, -16], [2, -24], [22, -12], [24, 10], [6, 23], [-14, 20]]), '#a5502f', { sh: 7, y0: -24, y1: 24, lw: 3 }); neon(c, new Path2D('M-8 -14 L0 -2 L-8 10 M0 -2 L14 2'), '#ffb03a', 2.2, 5); },
  missile: (c) => { cel(c, rr(-16, -7, 28, 14, 6), '#3f9a86', { sh: 3, metal: true, y0: -7, y1: 7 }); cel(c, poly([[10, -7], [24, 0], [10, 7]]), '#d79a3c', { sh: 2 }); cel(c, poly([[-18, -13], [-8, -6], [-8, 6], [-18, 13]]), '#d79a3c', { sh: 2 }); },
  plane: (c) => { cel(c, poly([[26, 0], [-20, -14], [-10, 0]]), '#fbf3e2', { sh: 2.4, dark: '#b9a9c9' }); cel(c, poly([[26, 0], [-20, 14], [-10, 0]]), '#cfd3ee', { sh: 2, dark: '#8a92c9' }); c.fillStyle = '#e0452f'; c.fill(circ(-4, -4, 2)); },
  hoop: (c) => { for (const [k, w] of [[INK, 9], ['#ffd23f', 5.4], ['#fff6c0', 1.6]] as const) line(c, circ(0, 0, 22), k, w); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.fillStyle = i % 2 ? '#d93a8c' : '#19b3a6'; c.fill(circ(Math.cos(a) * 22, Math.sin(a) * 22, 4)); } },
  star: (c) => { glow(c, 0, 0, 30, '#ffe9b0', 0.8); cel(c, star(5, 19, 8), '#ffe9b0', { sh: 3, lw: 2 }); },
  fan: (c) => { for (let i = 0; i < 5; i++) { c.save(); c.rotate(-0.7 + i * 0.35); cel(c, poly([[-14, -3], [20, -7], [28, 0], [20, 7], [-14, 3]]), i % 2 ? '#8c2f5c' : '#fbeee2', { lw: 1.6, sh: 2 }); c.restore(); } },
  bomb: (c) => { cel(c, circ(0, 0, 16), '#3b4a6b', { sh: 5, y0: -16, y1: 16, metal: true, light: '#8fa8d0' }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; cel(c, circ(Math.cos(a) * 18, Math.sin(a) * 18, 3.6), '#d9702e', { lw: 1.6, sh: 1 }); } glow(c, 0, 0, 13, '#9fe6ff', 1); },
  harpoon: (c) => { cel(c, rr(-32, -2.5, 46, 5, 2), '#e7d3ae', { sh: 1.4 }); cel(c, poly([[12, -11], [32, 0], [12, 11], [18, 0]]), '#d9702e', { sh: 2.4, metal: true, y0: -11, y1: 11 }); },
  hand: (c) => { cel(c, poly([[-26, -3], [6, -4], [10, -11], [30, 0], [10, 11], [6, 4], [-26, 3]]), '#e6b45c', { sh: 2.4, metal: true, y0: -10, y1: 10 }); },
  tooth: (c) => { cel(c, poly([[-18, -10], [26, 0], [-18, 10], [-10, 0]]), '#fff6ea', { sh: 3, dark: '#a887b0' }); glow(c, 0, 0, 22, '#e24bff', 0.4); },
  spear: (c) => { glow(c, 8, 0, 28, '#ffb82e', 0.6); cel(c, new Path2D('M-34 -3 L4 -5 L0 -12 L34 0 L0 12 L4 5 L-34 3 Z'), '#fffbe8', { sh: 2.4, dark: '#ffb82e' }); },
  moon: (c) => { glow(c, 0, 0, 28, '#ffe9b0', 0.8); cel(c, circ(0, 0, 13), '#ffe9b0', { sh: 5, y0: -13, y1: 13, dark: '#c78a5a', lw: 1.8 }); },
};
export function ensureShots(s: Phaser.Scene) {
  if (s.textures.exists('shots')) return; const keys = Object.keys(SHOTS), Q = 2, cv = canvas(72 * Q * keys.length, 72 * Q), c = cv.getContext('2d')!; c.lineJoin = 'round'; c.lineCap = 'round';
  keys.forEach((k, i) => { c.save(); c.scale(Q, Q); c.beginPath(); c.rect(i * 72, 0, 72, 72); c.clip(); c.translate(i * 72 + 36, 36); SHOTS[k](c); c.restore(); });
  const t = s.textures.addCanvas('shots', cv)!; keys.forEach((k, i) => t.add(k, 0, i * 72 * Q, 0, 72 * Q, 72 * Q));
}
/** Oggetti interattivi, dipinti con i colori del mondo. Restituisce chiavi "o-<nome>". */
export function paintProps(s: Phaser.Scene, w: WorldDef) {
  const add = (k: string, W: number, H: number, ox: number, oy: number, d: D) => { const key = 'o-' + k; if (s.textures.exists(key)) s.textures.remove(key); const cv = canvas(W * 2, H * 2), c = cv.getContext('2d')!; c.scale(2, 2); c.translate(ox, oy); c.lineJoin = 'round'; c.lineCap = 'round'; d(c); s.textures.addCanvas(key, cv); };
  const A = w.accent, T = w.top, G = w.ground, F = w.foe;
  add('spark', 40, 40, 20, 20, (c) => { glow(c, 0, 0, 19, '#ffc25c', 0.8); cel(c, star(4, 11, 4.4), '#ffd98a', { sh: 2, lw: 1.7, dark: '#ff7b3a' }); c.fillStyle = '#fff'; c.fill(circ(-1, -1, 2.2)); });
  add('heart', 50, 50, 25, 25, (c) => { glow(c, 0, 0, 24, '#ff5f7a', 0.7); cel(c, new Path2D('M0 14 C-22 -2 -14 -18 -5 -14 Q-1 -12 0 -8 Q1 -12 5 -14 C14 -18 22 -2 0 14 Z'), '#ff5f7a', { sh: 3.4, y0: -16, y1: 14 }); line(c, new Path2D('M-3 -10 L1 -4 L-3 0 L1 6'), '#ffd98a', 1.6); });
  add('frag', 64, 64, 32, 32, (c) => { glow(c, 0, 0, 31, w.sun, 0.9); const p = new Path2D(); p.arc(0, 0, 17, -2.3, 0.7); p.arc(0, 0, 9, 0.6, -2.2, true); p.closePath(); cel(c, p, '#ffc25c', { metal: true, sh: 2.4, y0: -17, y1: 12, light: '#fff0b8' }); for (let i = 0; i < 3; i++) { c.save(); c.rotate(-1.4 + i * 0.95); cel(c, poly([[14, -4], [27, 0], [14, 4]]), w.sun, { lw: 1.7, sh: 1.2 }); c.restore(); } });
  add('crate', 60, 60, 30, 56, (c) => { cel(c, rr(-23, -44, 46, 44, 5), mix(G, T, 0.45), { sh: 5, y0: -44, y1: 0, lw: 2.8 }); line(c, new Path2D('M-20 -30 H20 M-20 -14 H20'), rgba(INK, 0.5), 2); cel(c, rr(-25, -46, 50, 8, 2), T, { sh: 1.6, lw: 2 }); cel(c, rr(-25, -8, 50, 8, 2), T, { sh: 1.6, lw: 2 }); cel(c, star(8, 11, 6), F.g, { lw: 1.6, sh: 1.6 }); });
  add('shrine', 120, 150, 60, 140, (c) => { cel(c, poly([[-34, 0], [-26, -14], [26, -14], [34, 0]]), G, { sh: 4, y0: -14, y1: 0, lw: 2.8 }); cel(c, poly([[-13, -12], [-9, -62], [9, -62], [13, -12]]), T, { sh: 4, y0: -62, y1: -12 }); const r = new Path2D(); r.arc(0, -92, 31, 0.9, TAU + 0.5); line(c, r, INK, 11); line(c, r, '#ffb84d', 6.6); line(c, r, '#fff0c8', 1.8); for (let i = 0; i < 9; i++) { const a = 1.2 + i * 0.6; cel(c, circ(Math.cos(a) * 31, -92 + Math.sin(a) * 31, 3.6), T, { lw: 1.4, sh: 0.8 }); } });
  add('gate', 200, 230, 100, 220, (c) => { cel(c, poly([[-78, 0], [-66, -16], [66, -16], [78, 0]]), G, { sh: 4, y0: -16, y1: 0, lw: 3 }); const r = new Path2D(); r.arc(0, -106, 82, 0, TAU); line(c, r, INK, 20); line(c, r, T, 14); line(c, r, mix(T, '#ffffff', 0.6), 3); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; cel(c, poly([[Math.cos(a) * 90 - Math.sin(a) * 6, -106 + Math.sin(a) * 90 + Math.cos(a) * 6], [Math.cos(a) * 108, -106 + Math.sin(a) * 108], [Math.cos(a) * 90 + Math.sin(a) * 6, -106 + Math.sin(a) * 90 - Math.cos(a) * 6]]), A, { lw: 2, sh: 1.6 }); } });
  add('spring', 90, 50, 45, 44, (c) => { cel(c, rr(-28, -12, 56, 12, 4), G, { sh: 2.4, y0: -12, y1: 0 }); for (let i = 0; i < 3; i++) line(c, new Path2D(`M-14 ${-14 - i * 5} L14 ${-17 - i * 5}`), INK, 4); cel(c, blob([[-36, -26], [0, -38], [36, -26], [0, -21]]), A, { sh: 3.4, y0: -38, y1: -20 }); });
  add('crush', 120, 190, 60, 178, (c) => { cel(c, rr(-12, -176, 24, 130, 3), mix(G, INK, 0.3), { sh: 4, metal: true, y0: -170, y1: -40 }); cel(c, rr(-46, -58, 92, 48, 6), T, { sh: 7, metal: true, y0: -58, y1: -10, lw: 3 }); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? INK : A; c.fill(poly([[-44 + i * 15, -16], [-36 + i * 15, -28], [-28 + i * 15, -28], [-36 + i * 15, -16]])); } cel(c, poly([[-46, -10], [46, -10], [38, 2], [-38, 2]]), mix(G, INK, 0.3), { sh: 2 }); });
  add('icicle', 60, 100, 30, 6, (c) => { cel(c, poly([[-20, -2], [20, -2], [12, 34], [3, 82], [-8, 40], [-13, 22]]), '#cfeeff', { sh: 6, y0: 0, y1: 82, light: '#ffffff', dark: '#5fa8d8' }); });
  add('hook', 90, 90, 45, 45, (c) => { glow(c, 0, 0, 42, '#ff5fae', 0.5); for (const [k, q] of [[INK, 11], ['#ffd23f', 7], ['#fff6c0', 2]] as const) line(c, circ(0, 0, 19), k, q); cel(c, star(4, 9, 4), '#ff5fae', { sh: 1.6, lw: 1.6 }); });
  add('laser', 70, 60, 35, 6, (c) => { cel(c, rr(-24, -4, 48, 20, 5), G, { sh: 3, y0: -4, y1: 16 }); cel(c, poly([[-15, 14], [15, 14], [8, 32], [-8, 32]]), T, { sh: 2.6, metal: true, y0: 14, y1: 32 }); glow(c, 0, 32, 16, A, 1); });
  add('plat', 160, 56, 80, 12, (c) => { cel(c, rr(-60, 0, 120, 17, 7), T, { sh: 3.4, y0: 0, y1: 18, lw: 2.8, dark: mix(T, G, 0.6) }); cel(c, blob([[-46, 17], [46, 17], [26, 32], [0, 38], [-26, 32]], 0.7), G, { sh: 4, y0: 16, y1: 38 }); glow(c, 0, 27, 22, A, 0.8); c.fillStyle = A; c.fill(circ(0, 26, 5)); c.fillStyle = '#fff'; c.fillRect(-52, 3, 104, 1.8); });
  add('crum', 56, 34, 4, 4, (c) => { cel(c, rr(1, 0, 46, 17, 4), mix(T, G, 0.3), { sh: 3, y0: 0, y1: 18, lw: 2.6 }); line(c, new Path2D('M12 1 L17 8 L12 16 M32 1 L28 9 L34 16'), INK, 2); });
  add('page', 56, 34, 4, 4, (c) => { cel(c, rr(1, 0, 46, 14, 3), mix(T, '#ffffff', 0.4), { sh: 2.6, y0: 0, y1: 16, lw: 2.4 }); line(c, new Path2D('M8 5 H40 M8 9 H32'), rgba(A, 0.9), 1.8); });
  add('portal', 110, 150, 55, 75, (c) => { for (const [k, q] of [[INK, 14], [A, 9], ['#ffffff', 2.4]] as const) line(c, circ(0, 0, 34, 56), k, q); c.save(); c.clip(circ(0, 0, 32, 54)); c.fillStyle = mix(w.sky[0], INK, 0.4); c.fillRect(-40, -60, 80, 120); for (let i = 0; i < 6; i++) line(c, circ(0, 0, 6 + i * 6, 10 + i * 9), rgba(A, 0.5 - i * 0.06), 2); glow(c, 0, 0, 40, A, 0.7); c.restore(); });
  add('bars', 40, 200, 20, 200, (c) => { for (let i = 0; i < 4; i++) { cel(c, poly([[-15 + i * 10 - 3, 0], [-15 + i * 10 - 3, -180], [-15 + i * 10, -196], [-15 + i * 10 + 3, -180], [-15 + i * 10 + 3, 0]]), i % 2 ? A : T, { lw: 1.8, sh: 1.2 }); } });
}
