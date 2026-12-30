import { mix, rgba, rng, TAU, type Rng } from '../core/math';
import { blob, canvas, cel, circ, glow, line, poly, rr, INK, type Ctx } from './paint';
import type { WorldDef } from '../data/worlds';

/** Fondali: 3 strati affiancabili + cielo, dipinti per ogni mondo. */
export const LAYER_W = 1600, LAYER_H = 640;
const vgrad = (c: Ctx, y0: number, y1: number, ...cs: string[]) => { const g = c.createLinearGradient(0, y0, 0, y1); cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; };

export function paintSky(w: WorldDef): HTMLCanvasElement {
  const cv = canvas(1024, 768), c = cv.getContext('2d')!, r = rng(w.id * 31 + 5), dark = w.id === 6 || w.id === 7 || w.id === 10 || w.id === 1 || w.id === 5;
  c.fillStyle = vgrad(c, 0, 640, ...w.sky); c.fillRect(0, 0, 1024, 768);
  if (dark) for (let i = 0; i < 170; i++) { c.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.7})`; c.beginPath(); c.arc(r() * 1024, r() * 460, 0.4 + r() * r() * 2, 0, TAU); c.fill(); }
  // pennellate di nubi a nastro
  for (let i = 0; i < 13; i++) {
    const y = 60 + r() * 470, x = r() * 1024, l = 160 + r() * 380, h = 5 + r() * 22; c.fillStyle = rgba(mix(w.sky[2], w.sun, r() * 0.5), 0.06 + r() * 0.12);
    const p = blob([[x - l, y], [x - l * 0.4, y - h], [x + l * 0.2, y - h * 0.5], [x + l, y], [x + l * 0.3, y + h * 0.6], [x - l * 0.3, y + h * 0.4]]); c.fill(p); c.save(); c.translate(x > 512 ? -1024 : 1024, 0); c.fill(p); c.restore();
  }
  return cv;
}
const wrap = (c: Ctx, x: number, w: number, f: () => void) => { for (const o of [0, -LAYER_W, LAYER_W]) if (x + o + w > -20 && x + o - w < LAYER_W + 20) { c.save(); c.translate(x + o, 0); f(); c.restore(); } };
const ridge = (c: Ctx, r: Rng, base: number, amp: number, col: string, col2: string, step = 80, jag = false) => {
  const pts: [number, number][] = []; for (let x = 0; x < LAYER_W; x += step) pts.push([x, base - r() * amp]); pts.push([LAYER_W, pts[0][1]]);
  const p = new Path2D(); p.moveTo(0, LAYER_H); p.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i]; if (jag) p.lineTo(x, y); else p.bezierCurveTo(a + step / 2, b, x - step / 2, y, x, y); }
  p.lineTo(LAYER_W, LAYER_H); p.closePath(); c.fillStyle = vgrad(c, base - amp, LAYER_H, col, col2); c.fill(p); return pts;
};
type Prop = (c: Ctx, r: Rng, w: WorldDef, col: string, lit: string, depth: number) => void;
/** Una sagoma-simbolo per mondo, ripetuta a scale e profondità diverse. */
const PROPS: Prop[][] = [
  [ // Porto Lanterna: fari, gru, case a timpano, velieri
    (c, r, _w, col, lit) => { const h = 210 + r() * 130, b = 500; c.fillStyle = col; c.fill(poly([[-26, b], [-15, b - h], [15, b - h], [26, b]])); c.fillStyle = rgba('#ffffff', 0.1); for (let i = 0; i < 4; i++) c.fillRect(-22 + i, b - 40 - i * h * 0.22, 44 - i * 5, h * 0.09); c.fillStyle = col; c.fillRect(-22, b - h - 5, 44, 7); c.fillRect(-12, b - h - 30, 24, 28); glow(c, 0, b - h - 17, 60, lit, 0.7); c.fillStyle = lit; c.fillRect(-8, b - h - 26, 16, 18); c.fillStyle = col; c.fill(poly([[-18, b - h - 28], [0, b - h - 50], [18, b - h - 28]])); },
    (c, r, _w, col, lit) => { const n = 2 + ((r() * 3) | 0); for (let i = 0; i < n; i++) { const x = (i - n / 2) * 62, h = 90 + r() * 120; c.fillStyle = mix(col, '#ffffff', r() * 0.07); c.fill(poly([[x, 520], [x, 500 - h], [x + 29, 470 - h], [x + 58, 500 - h], [x + 58, 520]])); for (let k = 0; k < 7; k++) if (r() < 0.6) { c.fillStyle = rgba(lit, 0.5 + r() * 0.5); c.fill(rr(x + 9 + (k % 2) * 24, 515 - h + ((k / 2) | 0) * 34, 11, 16, 5)); } } },
    (c, r, _w, col) => { const h = 150 + r() * 80; c.fillStyle = col; c.fill(blob([[-80, 480], [80, 474], [56, 512], [-56, 512]], 0.6)); c.fillRect(-3, 480 - h, 6, h); c.fill(poly([[6, 480 - h], [70, 455], [6, 462]])); c.fill(poly([[-7, 500 - h], [-52, 458], [-7, 462]])); },
  ],
  [ // Nembi: canne d'organo, archi, cumuli
    (c, r, _w, col, lit) => { const n = 7; for (let i = 0; i < n; i++) { const h = 150 + Math.sin((i / (n - 1)) * Math.PI) * (130 + r() * 40), x = (i - n / 2) * 25; c.fillStyle = vgrad(c, 520 - h, 520, mix(col, '#ffffff', 0.18), col); c.fill(rr(x, 500 - h, 20, h + 60, 10)); c.fillStyle = rgba(INK, 0.4); c.fill(rr(x + 5, 540 - h * 0.7, 10, 15, 5)); } glow(c, 0, 330, 70, lit, 0.18); },
    (c, r, _w, col, lit) => { const h = 240 + r() * 90, y = 540 - h; c.fillStyle = col; const p = new Path2D(); p.moveTo(-64, 560); p.lineTo(-64, y + 60); p.quadraticCurveTo(-60, y + 6, 0, y - 40); p.quadraticCurveTo(60, y + 6, 64, y + 60); p.lineTo(64, 560); p.lineTo(42, 560); p.lineTo(42, y + 66); p.quadraticCurveTo(36, y + 24, 0, y); p.quadraticCurveTo(-36, y + 24, -42, y + 66); p.lineTo(-42, 560); p.closePath(); c.fill(p); glow(c, 0, y + 80, 50, lit, 0.35); c.save(); c.translate(0, y + 66); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.fillStyle = rgba(lit, 0.6); c.fill(blob([[0, -6], [5, -18], [0, -26], [-5, -18]])); } c.restore(); },
    (c, r, _w, col) => { for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 230, q = 28 + r() * 44, y = 520 - r() * 40; c.fillStyle = vgrad(c, y - q, y + q, mix(col, '#ffffff', 0.3), col); c.fill(circ(x, y, q, q * 0.72)); } },
  ],
  [ // Terrarossa: mesas stratificate, archi di roccia, pini
    (c, r, _w, col) => { const w = 80 + r() * 70, h = 190 + r() * 160; for (let i = 0; i < 6; i++) { const t = i / 6, ww = w * (0.62 + t * 0.5) + r() * 10; c.fillStyle = i % 2 ? mix(col, '#ffd9a0', 0.14) : col; c.fill(poly([[-ww, 520 - h * (1 - t)], [ww, 520 - h * (1 - t) - r() * 6], [ww + 10, 520 - h * (1 - t) + h / 5], [-ww - 8, 520 - h * (1 - t) + h / 5]])); } },
    (c, r, _w, col) => { const h = 220 + r() * 60; const p = new Path2D(`M-110 540 L-96 ${540 - h} Q0 ${500 - h} 104 ${545 - h} L124 540 L70 540 Q74 ${600 - h} 0 ${600 - h} Q-66 ${600 - h} -58 540 Z`); c.fillStyle = vgrad(c, 540 - h, 540, mix(col, '#ffd9a0', 0.2), col); c.fill(p); },
    (c, r, _w, col) => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 44 + r() * 14, k = 0.8 + r() * 0.9; c.fillStyle = mix(col, '#5d6b2a', 0.45); for (let j = 0; j < 4; j++) c.fill(poly([[x - (26 - j * 5) * k, 515 - j * 22 * k], [x, 470 - j * 24 * k], [x + (26 - j * 5) * k, 515 - j * 22 * k]])); } },
  ],
  [ // Officina: ingranaggi, ciminiere, tubi
    (c, r, _w, col, lit) => { const R = 62 + r() * 72, y = 400 - r() * 130, n = 14; c.save(); c.translate(0, y); c.fillStyle = col; for (let i = 0; i < n; i++) { c.rotate(TAU / n); c.fillRect(-R * 0.12, -R * 1.17, R * 0.24, R * 0.3); } const p = circ(0, 0, R); p.addPath(circ(0, 0, R * 0.68)); c.fill(p, 'evenodd'); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillRect(-R * 0.08, -R * 0.75, R * 0.16, R * 0.75); } c.fill(circ(0, 0, R * 0.24)); c.fillStyle = rgba(lit, 0.6); c.fill(circ(0, 0, R * 0.1)); c.restore(); c.fillStyle = col; c.fillRect(-9, y, 18, 560 - y); },
    (c, r, _w, col, lit) => { const h = 230 + r() * 130; c.fillStyle = col; c.fill(poly([[-34, 540], [-22, 540 - h], [22, 540 - h], [34, 540]])); c.fillRect(-28, 532 - h, 56, 13); c.fillStyle = rgba('#ffffff', 0.1); c.fillRect(-24, 560 - h, 8, h); for (let i = 0; i < 5; i++) { c.fillStyle = rgba(mix(col, '#ffffff', 0.5), 0.16); c.fill(circ(i * 13 + 4, 512 - h - i * 24, 15 + i * 8, 12 + i * 5)); } c.fillStyle = rgba(lit, 0.7); c.fill(rr(-7, 590 - h, 14, 20, 7)); },
    (c, r, _w, col) => { line(c, new Path2D(`M-130 ${330 + r() * 60} H-40 Q0 ${330} 0 400 V560`), col, 24); line(c, new Path2D(`M130 ${370 + r() * 60} H60 Q34 380 34 430 V560`), mix(col, '#ffffff', 0.08), 16); },
  ],
  [ // Biblioteca: scaffali-torre, libri aperti, gru di carta
    (c, r, w, col) => { const h = 250 + r() * 120; c.fillStyle = col; c.fill(poly([[-60, 550], [-54, 550 - h], [0, 524 - h], [58, 552 - h], [62, 550]])); for (let y = 0; y < h - 40; y += 34) for (let x = -46; x < 44; x += 8 + r() * 5) { c.fillStyle = r() < 0.12 ? rgba(w.sun, 0.7) : rgba(r() < 0.5 ? '#ffffff' : w.sky[0], 0.2 + r() * 0.25); c.fillRect(x, 545 - y - 24 + r() * 5, 5 + r() * 3, 22); } },
    (c, r, _w, col) => { const y = 440 - r() * 170; c.save(); c.translate(0, y); c.rotate((r() - 0.5) * 0.4); c.fillStyle = mix(col, '#ffffff', 0.5); c.fill(new Path2D('M0 0 Q-40 -34 -96 -16 L-92 34 Q-40 14 0 42 Z')); c.fillStyle = mix(col, '#ffffff', 0.32); c.fill(new Path2D('M0 0 Q40 -34 96 -16 L92 34 Q40 14 0 42 Z')); for (let i = 0; i < 4; i++) line(c, new Path2D(`M-82 ${-4 + i * 8} Q-40 ${-18 + i * 8} -10 ${6 + i * 8} M82 ${-4 + i * 8} Q40 ${-18 + i * 8} 10 ${6 + i * 8}`), rgba(col, 0.7), 1.6); c.restore(); },
    (c, r, w, col) => { for (let i = 0; i < 4; i++) { const x = (r() - 0.5) * 260, y = 160 + r() * 190, k = 0.6 + r() * 0.8; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#fffaf0'; c.fill(poly([[0, 0], [-40, -28], [-10, 8]])); c.fillStyle = mix(col, '#ffffff', 0.7); c.fill(poly([[0, 0], [34, -34], [12, 10]])); c.fillStyle = w.sun; c.fill(poly([[12, 10], [40, 2], [18, 14]])); c.restore(); } },
  ],
  [ // Circo: tendoni, ruota, festoni
    (c, r, w, col, lit) => { const k = 0.8 + r() * 0.7, y = 545; c.save(); c.translate(0, y); c.scale(k, k); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? col : mix(col, w.top, 0.45); const a = -132 + i * 44; c.fill(new Path2D(`M0 -200 Q${a * 0.5} -120 ${a} -92 L${a + 44} -92 Q${(a + 44) * 0.5} -120 0 -200 Z`)); c.fillRect(a * 0.86, -92, 39, 100); } for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? w.top : lit; c.fill(circ(-110 + i * 44, -90, 22, 12)); } c.fillStyle = lit; c.fill(poly([[0, -200], [0, -236], [32, -224], [2, -214]])); c.restore(); },
    (c, r, _w, col, lit) => { const R = 98 + r() * 44, y = 370; line(c, circ(0, y, R), col, 7); line(c, circ(0, y, R * 0.86), col, 3); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = Math.cos(a) * R, q = y + Math.sin(a) * R; line(c, new Path2D(`M0 ${y} L${x} ${q}`), col, 3); glow(c, x, q, 15, lit, 0.8); c.fillStyle = mix(col, lit, 0.3); c.fill(rr(x - 9, q, 18, 16, 5)); } line(c, new Path2D(`M0 ${y} L-60 560 M0 ${y} L60 560`), col, 9); },
    (c, r, w, _col, lit) => { const y = 120 + r() * 90; const p = new Path2D(`M-200 ${y} Q0 ${y + 120} 200 ${y}`); line(c, p, rgba('#ffffff', 0.35), 2); for (let i = 0; i <= 12; i++) { const t = i / 12, x = -200 + 400 * t, q = y + 240 * t * (1 - t); c.fillStyle = [lit, w.top, w.sun][i % 3]; c.fill(poly([[x - 9, q], [x + 9, q], [x, q + 20]])); } },
  ],
  [ // Anelli di Celeste: pianeti inanellati, archi d'osservatorio, rocce sospese
    (c, r, w, col) => { const R = 44 + r() * 62, y = 150 + r() * 160; c.save(); c.translate(0, y); c.rotate(-0.35); cel(c, circ(0, 0, R), mix(col, w.sun, 0.25 + r() * 0.4), { lw: 0, sh: R * 0.35, y0: -R, y1: R }); line(c, circ(0, 0, R * 1.8, R * 0.36), rgba(w.top, 0.75), R * 0.13); c.save(); c.clip(rr(-R * 2, -R * 2, R * 4, R * 2 - 2, 0)); c.fillStyle = mix(col, w.sun, 0.35); c.fill(circ(0, 0, R * 0.985)); c.restore(); c.restore(); },
    (c, r, _w, col) => { const y = 430 + r() * 60, q = 50 + r() * 50; cel(c, poly([[-q, y - 8], [-q * 0.5, y - 20], [q * 0.6, y - 18], [q, y], [q * 0.3, y + 34], [0, y + 76], [-q * 0.4, y + 30]]), col, { lw: 0, sh: 8, y0: y - 20, y1: y + 70 }); },
    (c, r, _w, col, lit) => { const h = 190 + r() * 60; c.fillStyle = col; c.fill(new Path2D(`M-58 560 V${560 - h + 58} A58 58 0 0 1 58 ${560 - h + 58} V560 Z`)); c.save(); c.translate(4, 560 - h + 40); c.rotate(-0.7); c.fill(rr(-14, -98, 28, 110, 6)); c.fillStyle = rgba(lit, 0.8); c.fill(circ(0, -98, 13, 4)); c.restore(); for (let i = 0; i < 3; i++) { c.fillStyle = rgba(lit, 0.45); c.fill(rr(-34 + i * 28, 500 - h * 0.3, 10, 26, 5)); } },
  ],
  [ // Corte delle Lanterne: pagode, lanterne, rami
    (c, r, _w, col, lit) => { const n = 3 + ((r() * 2) | 0); let y = 550; for (let i = 0; i < n; i++) { const w = 88 - i * 17; c.fillStyle = col; c.fillRect(-w * 0.6, y - 56, w * 1.2, 60); for (let k = -1; k <= 1; k++) { c.fillStyle = rgba(lit, 0.35 + r() * 0.5); c.fill(rr(k * w * 0.36 - 7, y - 40, 14, 24, 2)); } c.fillStyle = mix(col, '#ff6a50', 0.16); c.fill(new Path2D(`M${-w * 1.14} ${y - 50} Q${-w * 0.6} ${y - 60} ${-w * 0.4} ${y - 86} H${w * 0.4} Q${w * 0.6} ${y - 60} ${w * 1.14} ${y - 50} Q0 ${y - 62} ${-w * 1.14} ${y - 50} Z`)); y -= 80; } c.fillStyle = col; c.fillRect(-2.5, y - 34, 5, 40); },
    (c, r, _w, _col, lit) => { for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * 300, y = 110 + r() * 260, k = 0.6 + r() * 0.8; glow(c, x, y, 52 * k, lit, 0.5); c.fillStyle = mix(lit, '#d1402f', 0.45); c.fill(circ(x, y, 13 * k, 16 * k)); c.fillStyle = mix(lit, '#ffffff', 0.3); c.fill(circ(x, y + 2, 6 * k, 9 * k)); c.fillStyle = INK; c.fillRect(x - 6 * k, y - 17 * k, 12 * k, 3 * k); c.fillRect(x - 6 * k, y + 14 * k, 12 * k, 3 * k); } },
    (c, r, w, col) => { line(c, new Path2D('M-20 560 Q0 420 -40 330 M-20 430 Q40 380 90 372 M-34 370 Q-90 330 -120 340'), col, 13); for (let i = 0; i < 26; i++) { c.fillStyle = rgba(i % 3 ? w.sky[2] : w.top, 0.55 + r() * 0.4); c.fill(circ(-120 + r() * 220, 310 + r() * 80, 8 + r() * 14, 7 + r() * 9)); } },
  ],
  [ // Cantiere dei Ghiacci: scafi, gru, iceberg
    (c, r, w, col) => { const k = 0.9 + r() * 0.5; c.save(); c.translate(0, 550); c.scale(k, k); c.fillStyle = col; c.fill(poly([[-150, -120], [130, -104], [170, -132], [120, 0], [-120, 0]])); for (let i = 0; i < 7; i++) line(c, new Path2D(`M${-120 + i * 38} -112 L${-104 + i * 34} 0`), rgba(w.sky[2], 0.25), 4); c.fillStyle = mix(col, w.accent, 0.4); c.fillRect(-70, -176, 70, 58); c.fillRect(-40, -226, 24, 52); c.fillStyle = rgba('#ffffff', 0.75); c.fill(blob([[-154, -122], [-60, -128], [0, -118], [130, -108], [60, -104], [-80, -112]])); c.restore(); },
    (c, r, w, col) => { const h = 280 + r() * 80; c.strokeStyle = mix(col, w.accent, 0.25); line(c, new Path2D(`M-18 560 V${560 - h} M18 560 V${560 - h}`), mix(col, w.accent, 0.25), 7); for (let y = 0; y < h; y += 36) line(c, new Path2D(`M-18 ${560 - y} L18 ${524 - y} M18 ${560 - y} L-18 ${524 - y}`), mix(col, w.accent, 0.25), 3); line(c, new Path2D(`M-70 ${560 - h} H190 M0 ${520 - h} L190 ${560 - h} M0 ${520 - h} L-70 ${560 - h} M150 ${560 - h} V${660 - h}`), mix(col, w.accent, 0.25), 6); c.fillStyle = col; c.fillRect(134, 660 - h, 32, 26); },
    (c, r, _w, col) => { const h = 140 + r() * 160; c.fillStyle = vgrad(c, 550 - h, 550, '#ffffff', col); c.fill(poly([[-100, 556], [-62, 556 - h * 0.6], [-20, 556 - h], [26, 556 - h * 0.7], [64, 556 - h * 0.8], [110, 556]])); c.fillStyle = rgba(col, 0.55); c.fill(poly([[-20, 556 - h], [26, 556 - h * 0.7], [10, 556], [-30, 556]])); },
  ],
  [ // Deserto dei Minuti: clessidre giganti, obelischi-gnomone, quadranti sepolti
    (c, r, w, col, lit) => { const k = 0.8 + r() * 0.8; c.save(); c.translate(0, 552); c.scale(k, k); c.fillStyle = rgba(lit, 0.3); c.fill(new Path2D('M-50 -190 Q-54 -120 -8 -98 Q-54 -76 -50 -8 H50 Q54 -76 8 -98 Q54 -120 50 -190 Z')); c.fillStyle = w.top; c.fill(new Path2D('M-52 -8 Q0 -78 52 -8 Z')); c.fill(new Path2D('M-46 -150 Q0 -138 46 -150 L8 -100 H-8 Z')); c.fillStyle = col; c.fill(rr(-64, -206, 128, 18, 5)); c.fill(rr(-64, -10, 128, 18, 5)); c.fillRect(-60, -190, 8, 182); c.fillRect(52, -190, 8, 182); c.restore(); },
    (c, r, _w, col) => { const h = 230 + r() * 110; c.fillStyle = col; c.fill(poly([[-24, 556], [-15, 560 - h], [0, 530 - h], [15, 560 - h], [24, 556]])); c.fillStyle = rgba('#ffffff', 0.14); c.fill(poly([[-24, 556], [-15, 560 - h], [0, 530 - h], [-2, 556]])); for (let i = 0; i < 5; i++) { c.fillStyle = rgba(INK, 0.25); c.fillRect(-8, 590 - h + i * 32, 16, 5); } },
    (c, r, w, col) => { const R = 100 + r() * 46; c.save(); c.translate(0, 530); c.rotate(0.25); c.fillStyle = col; c.fill(circ(0, 0, R)); c.fillStyle = mix(col, w.top, 0.55); c.fill(circ(0, 0, R * 0.84)); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillStyle = col; c.fillRect(-3, -R * 0.8, 6, R * 0.16); } line(c, new Path2D(`M0 0 L${R * 0.3} ${-R * 0.58} M0 0 L${-R * 0.36} ${-R * 0.2}`), INK, 8); c.restore(); },
  ],
  [ // Cimitero delle Stelle: costole cosmiche, corone cadute, stelle spente
    (c, r, w, col) => { for (let i = 0; i < 5; i++) { const x = (i - 2) * 52, h = 260 - Math.abs(i - 2) * 34 + r() * 30; line(c, new Path2D(`M${x} 560 Q${x - 54} ${560 - h * 0.6} ${x + 20} ${560 - h}`), mix(col, w.top, 0.3), 20 - Math.abs(i - 2) * 2); } },
    (c, r, w, col) => { const k = 1.4 + r() * 1.2, y = 556; c.save(); c.translate(0, y); c.rotate((r() - 0.5) * 0.5); c.scale(k, k); c.fillStyle = mix(col, '#d99a3a', 0.35); c.fill(poly([[-46, 6], [-56, -62], [-28, -24], [0, -84], [28, -24], [56, -62], [46, 6]])); c.fillStyle = rgba(w.sun, 0.8); c.fill(circ(0, -20, 6)); c.restore(); },
    (c, r, w, col) => { const R = 40 + r() * 56, y = 180 + r() * 170; glow(c, 0, y, R * 1.9, w.sun, 0.35); c.fillStyle = mix(col, '#000000', 0.2); c.fill(circ(0, y, R)); for (let i = 0; i < 6; i++) { const a = r() * TAU; line(c, new Path2D(`M${Math.cos(a) * R * 0.2} ${y + Math.sin(a) * R * 0.2} L${Math.cos(a + 0.4) * R * 0.6} ${y + Math.sin(a + 0.4) * R * 0.6} L${Math.cos(a) * R * 0.95} ${y + Math.sin(a) * R * 0.95}`), rgba(w.sun, 0.75), 2.6); } },
  ],
  [ // Trono dello Zenit: colonne, scalinate, troni di nubi, raggi
    (c, r, _w, col, lit) => { const h = 280 + r() * 90; c.fillStyle = vgrad(c, 560 - h, 560, '#ffffff', col); c.fillRect(-23, 560 - h, 46, h); for (let i = 0; i < 4; i++) { c.fillStyle = rgba(col, 0.55); c.fillRect(-17 + i * 10, 566 - h, 4, h); } c.fillStyle = mix(col, lit, 0.6); c.fill(rr(-36, 544 - h, 72, 18, 6)); c.fill(rr(-34, 540, 68, 20, 5)); c.save(); c.translate(0, 520 - h); for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * 0.4); c.fill(poly([[-5, 4], [0, -34 + Math.abs(i) * 5], [5, 4]])); c.restore(); } c.restore(); },
    (c, r, _w, col) => { const y = 300 + r() * 160; for (let i = 0; i < 8; i++) { const x = (r() - 0.5) * 220, q = 24 + r() * 34; c.fillStyle = vgrad(c, y - 40, y + 50, '#ffffff', mix(col, '#ffffff', 0.4)); c.fill(circ(x, y + r() * 26, q, q * 0.62)); } },
    (c, r, _w, col, lit) => { const k = 0.9 + r() * 0.4; c.save(); c.translate(0, 560); c.scale(k, k); for (let i = 0; i < 8; i++) { c.fillStyle = mix('#ffffff', col, 0.2 + i * 0.09); c.fillRect(-150 + i * 15, -20 - i * 20, 300 - i * 30, 21); } c.fillStyle = mix(col, lit, 0.7); c.fill(new Path2D('M-32 -160 V-250 Q0 -300 32 -250 V-160 Z')); c.restore(); },
  ],
];
export function paintLayer(w: WorldDef, depth: 0 | 1 | 2): HTMLCanvasElement {
  const s = depth === 0 ? 0.8 : 1, cv = canvas(LAYER_W * s, LAYER_H * s), c = cv.getContext('2d')!, r = rng(w.id * 97 + depth * 13 + 3);
  c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const col = [mix(w.far, w.sky[2], 0.42), mix(w.mid, w.sky[1], 0.22), w.near][depth], lit = depth === 2 ? w.accent : mix(w.sun, '#ffffff', 0.15), low = mix(col, w.sky[2], [0.65, 0.42, 0.15][depth]);
  const set = PROPS[w.id], n = [8, 7, 5][depth], base = [450, 500, 575][depth];
  const jag = w.id === 2 || w.id === 8 || w.id === 10;
  if (depth === 0) ridge(c, r, base, 90, col, low, 100, jag);
  // ritmo irregolare: gli elementi si addensano e si diradano invece di ripetersi
  const order: number[] = []; for (let i = 0; i < n; i++) order.push(i % 7 === 6 ? 2 : i % 3 === 2 ? 2 : i % 3);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5 + (r() - 0.5) * 0.7) / n) * LAYER_W, k = [0.62, 0.95, 1.12][depth] * (0.8 + r() * 0.4), sd = (r() * 1e6) | 0, kind = order[(i + depth) % n];
    wrap(c, x, 260 * k, () => { c.translate(0, base + 55 - 555 * k); c.scale(k, k); set[kind](c, rng(sd), w, col, lit, depth); });
  }
  if (depth > 0) ridge(c, r, base + 36, depth === 1 ? 44 : 36, mix(col, w.sky[2], depth === 1 ? 0.1 : 0), low, depth === 1 ? 100 : 80, jag);
  // foschia verso il basso: stacca il piano di gioco dal fondale
  const g = c.createLinearGradient(0, base - 160, 0, LAYER_H); g.addColorStop(0, rgba(w.sky[2], 0)); g.addColorStop(1, rgba(depth === 2 ? mix(w.near, INK, 0.3) : w.sky[2], [0.75, 0.6, 0.6][depth])); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, LAYER_W, LAYER_H);
  return cv;
}

/* ───────── Tasselli del terreno ───────── */
export const TS = 96; // risoluzione texture di un tassello da 48 unità
/** maschera: 1 = vicino sopra, 2 = destra, 4 = sotto, 8 = sinistra. */
function groundTile(c: Ctx, w: WorldDef, mask: number, v: number, deep: boolean) {
  const r = rng(mask * 31 + v * 7 + w.id * 101 + (deep ? 999 : 0)), up = !(mask & 1), rt = !(mask & 2), dn = !(mask & 4), lf = !(mask & 8);
  const G = deep ? mix(w.ground, INK, 0.6) : mix(w.ground, INK, up ? 0.1 : 0.4), D = mix(G, INK, 0.45), L = mix(G, '#ffffff', 0.2);
  const R = 9; c.save(); const p = new Path2D(); p.roundRect(0, 0, 48, 48, [up && lf ? R : 0, up && rt ? R : 0, dn && rt ? R : 0, dn && lf ? R : 0]); c.clip(p);
  const g = c.createLinearGradient(0, 0, 0, 48); g.addColorStop(0, G); g.addColorStop(1, deep ? G : mix(G, INK, up ? 0.34 : 0.3)); c.fillStyle = g; c.fillRect(0, 0, 48, 48);
  if (!deep) {
    c.lineWidth = 1.7; c.strokeStyle = rgba(D, 0.8);
    switch (w.mat) {
      case 'brick': case 'roof': for (let y = 0; y < 3; y++) { const o = (y + v) % 2 ? 12 : 0; for (let x = -1; x < 3; x++) { c.fillStyle = rgba(r() < 0.5 ? L : D, 0.16 + r() * 0.16); c.fill(rr(x * 24 + o + 1.5, y * 16 + 1.5, 21, 13, 3)); } } break;
      case 'cloud': case 'marble': for (let i = 0; i < 3; i++) line(c, new Path2D(`M${r() * 48} 0 Q${r() * 48} 24 ${r() * 48} 48`), rgba(L, 0.35), 1.4); c.fillStyle = rgba(L, 0.14); c.fillRect(0, 22, 48, 2); break;
      case 'rock': case 'bone': case 'moon': for (let i = 0; i < 4; i++) { const x = r() * 48, y = r() * 48, q = 5 + r() * 9; c.fillStyle = rgba(r() < 0.5 ? L : D, 0.35); c.fill(w.mat === 'moon' ? circ(x, y, q, q * 0.7) : poly([[x - q, y], [x - q * 0.2, y - q * 0.7], [x + q, y - q * 0.1], [x + q * 0.4, y + q * 0.7]])); } break;
      case 'brass': c.fillStyle = rgba(L, 0.14); c.fill(rr(4, 4, 40, 40, 4)); c.strokeStyle = rgba(D, 0.9); c.stroke(rr(4, 4, 40, 40, 4)); for (const [x, y] of [[9, 9], [39, 9], [9, 39], [39, 39]]) { c.fillStyle = D; c.fill(circ(x, y, 2.6)); c.fillStyle = L; c.fill(circ(x - 0.6, y - 0.6, 1.2)); } break;
      case 'paper': for (let i = 0; i < 6; i++) { c.fillStyle = rgba(i % 2 ? L : D, 0.24); c.fillRect(0, i * 8 + 1, 48, 4); } line(c, new Path2D(`M${r() * 40} 0 L${r() * 40} 48`), rgba(D, 0.35), 1.3); break;
      case 'tent': c.fillStyle = rgba(L, 0.3); c.fill(poly([[24, 6], [42, 24], [24, 42], [6, 24]])); c.fillStyle = rgba(w.accent, 0.5); c.fill(circ(24, 24, 3)); break;
      case 'ice': c.fillStyle = rgba('#ffffff', 0.2); c.fill(poly([[r() * 20, 0], [r() * 20 + 18, 0], [r() * 20, 48], [-10, 48]])); line(c, new Path2D(`M${10 + r() * 30} 4 L${10 + r() * 30} 24 L${r() * 44} 44`), rgba('#ffffff', 0.45), 1.2); break;
      case 'sand': for (let i = 0; i < 4; i++) { const y = 8 + i * 12; line(c, new Path2D(`M0 ${y} Q12 ${y - 5} 24 ${y} T48 ${y}`), rgba(i % 2 ? L : D, 0.4), 1.6); } break;
    }
  }
  const edge = (x0: number, y0: number, x1: number, y1: number) => { const e = c.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, rgba(INK, 0.55)); e.addColorStop(1, rgba(INK, 0)); c.fillStyle = e; c.fillRect(0, 0, 48, 48); };
  if (lf) edge(0, 0, 12, 0); if (rt) edge(48, 0, 34, 0); if (dn) edge(0, 48, 0, 30);
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'butt';
  if (lf) line(c, new Path2D(`M1.5 ${up ? 7 : -1} V${dn ? 41 : 49}`), INK, 3); if (rt) line(c, new Path2D(`M46.5 ${up ? 7 : -1} V${dn ? 41 : 49}`), INK, 3); if (dn) line(c, new Path2D(`M${lf ? 7 : -1} 46.5 H${rt ? 41 : 49}`), INK, 3);
  if (up) cap(c, w, lf, rt, r);
}
function cap(c: Ctx, w: WorldDef, lf: boolean, rt: boolean, r: Rng) {
  // bordo calpestabile: sempre il colore più leggibile del mondo
  const p = new Path2D(), T = w.top, x0 = lf ? 0 : -3, x1 = rt ? 48 : 51; p.moveTo(x0, lf ? 9 : 1.5); if (lf) p.quadraticCurveTo(0, 1.5, 8, 1.5); p.lineTo(rt ? 40 : x1, 1.5); if (rt) p.quadraticCurveTo(48, 1.5, 48, 9);
  const drip = w.mat === 'brick' || w.mat === 'brass' || w.mat === 'marble' || w.mat === 'roof' ? 0 : 1;
  if (drip) { p.lineTo(x1, 12); const n = 3; for (let i = 0; i < n; i++) { const a = x1 - ((i + 0.5) * (x1 - x0)) / n, b = x1 - ((i + 1) * (x1 - x0)) / n; p.quadraticCurveTo(a, 13 + (i === 1 ? 8 : 4) + r() * 4, b, 12); } } else { p.lineTo(x1, 13); p.lineTo(x0, 13); }
  p.closePath(); const g = c.createLinearGradient(0, 0, 0, 16); g.addColorStop(0, mix(T, '#ffffff', 0.35)); g.addColorStop(1, mix(T, w.ground, 0.3)); c.fillStyle = g; c.fill(p); line(c, p, INK, 2.6);
  if (w.mat === 'roof' || w.mat === 'brick') for (let i = 0; i < 3; i++) line(c, new Path2D(`M${8 + i * 16} 3 V12`), rgba(INK, 0.4), 1.6);
  if (w.mat === 'brass') for (let i = 0; i < 3; i++) { c.fillStyle = rgba(INK, 0.6); c.fill(circ(8 + i * 16, 7.4, 1.8)); }
  if (w.mat === 'tent') for (let i = 0; i < 3; i++) { c.fillStyle = w.accent; c.fill(circ(8 + i * 16, 15, 2)); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(lf ? 8 : 0, 3, (rt ? 40 : 48) - (lf ? 8 : 0), 1.6);
}
/** Indici: 0-15 maschere v0, 16-31 v1, 32-47 profondo, 48+ speciali. */
export const TI = { one: 48, oneL: 49, oneR: 50, oneS: 51, brk: 52, beltR: 53, beltL: 54, spike: 55, spikePit: 56 };
export function paintTiles(w: WorldDef): HTMLCanvasElement {
  const pad = 2, cell = TS + pad * 2, cols = 8, rows = 8, cv = canvas(cols * cell, rows * cell), c = cv.getContext('2d')!;
  const one = canvas(TS, TS), o = one.getContext('2d')!;
  const put = (i: number, f: (c: Ctx) => void) => {
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, TS, TS); o.scale(TS / 48, TS / 48); o.lineJoin = 'round'; f(o);
    const x = (i % cols) * cell + pad, y = ((i / cols) | 0) * cell + pad;
    // estrusione dei bordi: niente fessure fra i tasselli
    c.drawImage(one, 0, 0, TS, 1, x, y - pad, TS, pad); c.drawImage(one, 0, TS - 1, TS, 1, x, y + TS, TS, pad); c.drawImage(one, 0, 0, 1, TS, x - pad, y, pad, TS); c.drawImage(one, TS - 1, 0, 1, TS, x + TS, y, pad, TS); c.drawImage(one, x, y);
  };
  for (let m = 0; m < 16; m++) { put(m, (k) => groundTile(k, w, m, 0, false)); put(m + 16, (k) => groundTile(k, w, m, 1, false)); put(m + 32, (k) => groundTile(k, w, m, 0, true)); }
  const plank = (lf: boolean, rt: boolean) => (k: Ctx) => {
    const p = new Path2D(); p.roundRect(lf ? 1.5 : -4, 1.5, 48 + (lf ? 0 : 4) + (rt ? 0 : 4) - (lf ? 1.5 : 0) - (rt ? 1.5 : 0), 14, [lf ? 6 : 0, rt ? 6 : 0, rt ? 8 : 0, lf ? 8 : 0]);
    cel(k, p, w.top, { sh: 3, y0: 0, y1: 18, lw: 2.8, dark: mix(w.top, w.ground, 0.6) }); k.fillStyle = 'rgba(255,255,255,.5)'; k.fillRect(lf ? 7 : 0, 3.6, 48 - (lf ? 7 : 0) - (rt ? 7 : 0), 1.8);
    k.fillStyle = w.accent; k.fill(circ(24, 10, 2.4)); if (lf || rt) { const x = lf ? 10 : 38; line(k, new Path2D(`M${x} 16 L${lf ? 20 : 28} 30`), INK, 4); line(k, new Path2D(`M${x} 16 L${lf ? 20 : 28} 30`), w.ground, 1.6); }
  };
  put(TI.one, plank(false, false)); put(TI.oneL, plank(true, false)); put(TI.oneR, plank(false, true)); put(TI.oneS, plank(true, true));
  put(TI.brk, (k) => { cel(k, rr(1.5, 1.5, 45, 45, 7), mix(w.ground, w.top, 0.35), { sh: 5, y0: 0, y1: 48, lw: 3 }); line(k, new Path2D('M10 4 L18 18 L12 28 L22 44 M18 18 L34 12 L44 20 M34 12 L38 32 L28 40'), INK, 2.4); line(k, new Path2D('M10 5 L18 19 M18 19 L34 13'), rgba(w.accent, 0.9), 1.2); });
  const belt = (d: number) => (k: Ctx) => { cel(k, rr(-4, 1.5, 56, 45, 0), mix(w.ground, INK, 0.45), { sh: 0, y0: 0, y1: 48, lw: 0 }); k.fillStyle = '#2a2230'; k.fillRect(0, 1, 48, 15); for (let i = 0; i < 3; i++) { k.fillStyle = w.top; k.fill(poly(d > 0 ? [[4 + i * 16, 4], [11 + i * 16, 8.5], [4 + i * 16, 13]] : [[11 + i * 16, 4], [4 + i * 16, 8.5], [11 + i * 16, 13]])); } line(k, new Path2D('M0 1.5 H48 M0 16 H48'), INK, 2.6); for (let i = 0; i < 2; i++) { cel(k, circ(12 + i * 24, 27, 8), w.top, { sh: 2, lw: 2 }); k.fillStyle = INK; k.fill(circ(12 + i * 24, 27, 2.6)); } };
  put(TI.beltR, belt(1)); put(TI.beltL, belt(-1));
  const spikes = (k: Ctx) => { for (let i = 0; i < 4; i++) cel(k, poly([[i * 12 - 0.5, 49], [i * 12 + 6, 17 + (i % 2) * 6], [i * 12 + 12.5, 49]]), mix(w.accent, '#ffffff', 0.25), { sh: 2.4, y0: 16, y1: 50, lw: 2.2, dark: mix(w.accent, INK, 0.55) }); };
  put(TI.spike, spikes); put(TI.spikePit, spikes);
  return cv;
}

/* ───────── Decorazioni di primo piano ───────── */
export function paintDecor(w: WorldDef, k: number): HTMLCanvasElement {
  const cv = canvas(240, 300), c = cv.getContext('2d')!; c.scale(2, 2); c.translate(60, 146); c.lineJoin = 'round'; c.lineCap = 'round';
  const A = w.ground, T = w.top, G = w.accent, o = (y0: number, y1 = 0) => ({ sh: 3, y0, y1, lw: 2.4 });
  const post = (h: number, col: string) => cel(c, rr(-3, -h, 6, h, 2), col, { sh: 1.6, y0: -h, y1: 0, lw: 2 });
  if (k === 0) { // luce del mondo
    switch (w.mat) {
      case 'brick': case 'roof': post(78, mix(A, INK, 0.4)); cel(c, rr(-11, -102, 22, 26, 6), T, o(-102, -76)); glow(c, 0, -89, 44, G, 0.9); c.fillStyle = mix(G, '#ffffff', 0.55); c.fill(rr(-6, -97, 12, 16, 4)); cel(c, poly([[-16, -101], [0, -114], [16, -101]]), G, o(-114, -100)); break;
      case 'rock': case 'bone': cel(c, blob([[-24, 0], [-20, -16], [0, -22], [22, -15], [26, 0]], 0.6), A, o(-22)); for (const [x, h, d] of [[-9, 46, -0.2], [2, 64, 0.05], [12, 38, 0.3]] as const) { c.save(); c.translate(x, -14); c.rotate(d); cel(c, poly([[-7, 0], [-8, -h * 0.7], [0, -h], [8, -h * 0.7], [7, 0]]), G, o(-h)); c.restore(); } glow(c, 0, -40, 50, G, 0.55); break;
      case 'brass': post(60, mix(A, INK, 0.3)); cel(c, circ(0, -72, 17), T, { ...o(-90, -54), metal: true }); c.fillStyle = INK; c.fill(circ(0, -72, 11)); glow(c, 0, -72, 40, G, 0.9); c.fillStyle = G; c.fill(circ(0, -72, 7.5)); break;
      case 'moon': case 'cloud': post(52, T); line(c, circ(0, -74, 24, 9), INK, 6); line(c, circ(0, -74, 24, 9), T, 3); cel(c, circ(0, -74, 13), G, o(-88, -60)); glow(c, 0, -74, 46, G, 0.8); break;
      case 'paper': for (let i = 0; i < 4; i++) cel(c, rr(-22 + i * 3 + (i % 2) * 6, -13 - i * 12, 40 - i * 4, 11, 2), [mix(A, INK, 0.2), G, '#2c4a9c', T][i], o(-13 - i * 12, -i * 12)); cel(c, blob([[-5, -49], [0, -72], [5, -49]]), G, o(-72, -48)); glow(c, 0, -58, 40, G, 0.9); break;
      case 'tent': post(84, T); for (let i = 0; i < 4; i++) { const a = i * 0.8 - 1.2; line(c, new Path2D(`M0 -82 Q${a * 22} -70 ${a * 34} -${56 - Math.abs(a) * 6}`), INK, 2); c.fillStyle = [G, w.sun, T, '#ffffff'][i]; c.fill(circ(a * 34, -56 + Math.abs(a) * 6, 5)); glow(c, a * 34, -56 + Math.abs(a) * 6, 20, G, 0.7); } cel(c, circ(0, -90, 9), G, o(-99, -81)); break;
      case 'ice': cel(c, poly([[-24, 0], [-18, -52], [-8, -30], [2, -84], [14, -34], [22, -46], [26, 0]]), '#cfeeff', { ...o(-84), light: '#ffffff' }); glow(c, 0, -34, 46, '#9fe6ff', 0.55); break;
      case 'sand': cel(c, rr(-20, -76, 40, 8, 3), T, o(-76, -68)); cel(c, rr(-20, -8, 40, 8, 3), T, o(-8)); c.fillStyle = rgba(G, 0.55); const q = new Path2D('M-15 -68 Q-17 -44 -3 -38 Q-17 -32 -15 -8 H15 Q17 -32 3 -38 Q17 -44 15 -68 Z'); c.fill(q); c.fillStyle = T; c.fill(new Path2D('M-14 -8 Q0 -30 14 -8 Z')); line(c, q, INK, 2.4); glow(c, 0, -38, 36, w.sun, 0.6); break;
      default: post(70, '#ffffff'); cel(c, blob([[-20, -72], [20, -72], [12, -58], [-12, -58]]), T, o(-74, -56)); cel(c, blob([[-10, -74], [-6, -92], [0, -104], [7, -90], [10, -74]]), G, o(-104, -72)); glow(c, 0, -86, 48, G, 0.9);
    }
  } else if (k === 1) { // cumulo basso
    const r = rng(w.id + 40);
    if (w.mat === 'rock' || w.mat === 'cloud' || w.mat === 'moon' || w.mat === 'sand' || w.mat === 'ice' || w.mat === 'bone') for (let i = 0; i < 5; i++) { const x = -32 + i * 15, q = 9 + r() * 10; cel(c, w.mat === 'cloud' || w.mat === 'sand' ? circ(x, -q * 0.6, q, q * 0.8) : poly([[x - q, 0], [x - q * 0.7, -q], [x, -q * 1.5], [x + q * 0.8, -q * 0.8], [x + q, 0]]), i % 2 ? mix(A, T, 0.5) : A, o(-20)); }
    else { cel(c, rr(-30, -30, 30, 30, 3), mix(A, T, 0.4), o(-30)); line(c, new Path2D('M-27 -27 L-3 -3 M-3 -27 L-27 -3'), rgba(INK, 0.6), 2.4); cel(c, blob([[4, 0], [1, -18], [6, -34], [26, -34], [31, -18], [28, 0]], 0.7), mix(A, G, 0.3), o(-34)); line(c, new Path2D('M3 -10 H30 M3 -25 H29'), T, 2.6); }
  } else { // stendardo del sole
    post(112, mix(A, INK, 0.45)); cel(c, new Path2D('M3 -110 H46 L38 -88 L46 -64 Q24 -56 3 -66 Z'), w.foe.a, o(-110, -58)); for (let i = 0; i < 8; i++) { c.save(); c.translate(21, -87); c.rotate((i / 8) * TAU); c.fillStyle = w.foe.g; c.fill(poly([[-2.6, -7], [0, -15], [2.6, -7]])); c.restore(); } c.fillStyle = w.foe.g; c.fill(circ(21, -87, 6)); cel(c, circ(0, -114, 5), w.foe.g, { sh: 1.4, lw: 2 });
  }
  return cv;
}

export const FRONT_H = 66;
/** Sagome in primissimo piano: basse, scure, diverse per mondo. Danno profondità senza coprire il gioco. */
export function paintFront(w: WorldDef): HTMLCanvasElement {
  const cv = canvas(LAYER_W, FRONT_H), c = cv.getContext('2d')!, r = rng(900 + w.id), col = mix(w.near, INK, 0.62), H = FRONT_H; c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  const poly2 = (p: number[][]) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }, disc = (x: number, y: number, q: number) => { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); };
  for (let x = 40; x < LAYER_W - 90; x += 95 + r() * 150) { const h = 24 + r() * 34, y = H - h; switch (w.id) {
    case 0: c.fillRect(x, y, 13, h); disc(x + 6.5, y, 9); c.lineWidth = 4; c.beginPath(); c.moveTo(x + 6, y + 8); c.quadraticCurveTo(x + 45, H + 6, x + 84, y + 14); c.stroke(); c.fillRect(x + 78, y + 8, 12, h); break; // bitte e gomene
    case 1: for (let i = 0; i < 4; i++) disc(x + i * 19, H - 4 - (i % 2) * 8, 12 + r() * 10); break;
    case 2: poly2([[x - 14, H], [x - 4, y + 8], [x + 12, y], [x + 26, y + 14], [x + 46, y + 22], [x + 58, H]]); break;
    case 3: for (let i = 0; i < 9; i++) { c.save(); c.translate(x + 20, H + 4); c.rotate((i / 9) * TAU); c.fillRect(-5, -h, 10, 14); c.restore(); } disc(x + 20, H + 4, h - 8); break;
    case 4: for (let i = 0; i < 4; i++) c.fillRect(x + i * 13 + r() * 2, H - h * (0.6 + r() * 0.4), 11, h); poly2([[x + 54, H], [x + 74, y + 6], [x + 88, H]]); break;
    case 5: c.lineWidth = 3; c.beginPath(); c.moveTo(x - 10, y + 6); c.quadraticCurveTo(x + 40, y + 26, x + 90, y + 6); c.stroke(); for (let i = 0; i < 5; i++) poly2([[x + i * 19 - 4, y + 11], [x + i * 19 + 12, y + 11], [x + i * 19 + 4, y + 30]]); c.fillRect(x - 13, y, 6, h); break;
    case 6: disc(x, H + 6, h * 0.7); c.lineWidth = 4; c.beginPath(); c.ellipse(x, H - 6, h, h * 0.24, -0.25, 0, TAU); c.stroke(); break;
    case 7: c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + i * 7, H); c.quadraticCurveTo(x + i * 7, y + 12, x + i * 9 - 8, y + r() * 14); c.stroke(); } disc(x - 8, y + 4, 5); break;
    case 8: poly2([[x, H], [x + 8, y], [x + 17, H]]); poly2([[x + 14, H], [x + 28, y + 14], [x + 38, H]]); poly2([[x - 14, H], [x - 5, y + 18], [x + 4, H]]); break;
    case 9: c.beginPath(); c.moveTo(x - 60, H); c.quadraticCurveTo(x, y, x + 34, y + 12); c.quadraticCurveTo(x + 44, H - 12, x + 100, H); c.fill(); break;
    case 10: c.lineWidth = 9; c.beginPath(); c.moveTo(x, H + 4); c.quadraticCurveTo(x - 4, y, x + 32, y + 4); c.stroke(); c.beginPath(); c.moveTo(x + 30, H + 4); c.quadraticCurveTo(x + 28, y + 14, x + 54, y + 18); c.stroke(); break;
    default: c.fillRect(x, y + 8, 26, h); c.fillRect(x - 6, y, 38, 9); poly2([[x + 48, H], [x + 52, H - 16], [x + 74, H - 12], [x + 82, H]]);
  } }
  const g = c.createLinearGradient(0, H - 26, 0, H); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.9)); c.fillStyle = g; c.fillRect(0, 0, LAYER_W, H); return cv;
}
