import type Phaser from 'phaser';
import { clamp, TAU } from '../core/math';
import { canvas, circ, type Ctx } from './paint';

/** Forme grandi degli effetti, calcolate punto per punto: bordo netto fuori, sfumato dentro. Sono bianche e prendono colore in gioco. */
const Q = 256, HALF = Q / 2, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const noise = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, smoothN = (x: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return noise(i) * (1 - u) + noise(i + 1) * u; };
/** Angolo della punta della falce nel disegno: serve a chi la ruota per sapere dove sta il filo. */
export const TIP = 0.62;
const TAIL = -2.05, arcT = (x: number, y: number) => (wrap(Math.atan2(y, x) - (TIP + TAIL) / 2) + (TIP - TAIL) / 2) / (TIP - TAIL);
type Px = (x: number, y: number, r: number, a: number) => number;
const SHAPES: Record<string, Px> = {
  falce: (x, y, r) => { const t = arcT(x, y); if (t <= 0 || t >= 1) return 0; const th = 66 * Math.pow(t, 0.75) * Math.pow(1 - t, 0.32), d = 121 - r; if (d < -1 || d > th) return 0; const u = d / th, st = 0.7 + 0.3 * smoothN(d * 0.55 + 3); return clamp(d + 1, 0, 1) * Math.pow(1 - u, 0.85) * Math.pow(t, 0.7) * (u > 0.22 ? st : 1); },
  filo: (x, y, r) => { const t = arcT(x, y); if (t <= 0.12 || t >= 1) return 0; const q = (t - 0.12) / 0.88, th = 21 * Math.pow(q, 1.1) * Math.pow(1 - q, 0.36), d = 119 - r; return d < -1 || d > th ? 0 : clamp(d + 1, 0, 1) * clamp((th - d) * 0.5, 0, 1); },
  urto: (_x, _y, r) => { const d = 121 - r; if (d < -1) return 0; return clamp(d + 1, 0, 1) * Math.max(d < 7 ? 1 : 0, 0.6 * Math.exp(-Math.max(0, d - 7) / 6.5)); },
  corona: (_x, _y, r, a) => { const k = ((a / TAU + 1) % 1) * 15, i = Math.floor(k), f = k - i, L = 26 + 40 * noise(i + 5), tip = Math.pow(1 - Math.abs(f * 2 - 1), 1.5), R = 58 + 7 + L * tip; if (r < 54 || r > R) return 0; return clamp((r - 54) * 0.6, 0, 1) * clamp((R - r) * 0.7, 0, 1) * (1 - 0.45 * (r - 54) / 68); },
  lampo: (x, y) => { const v = Math.pow(Math.abs(x) / 124, 0.52) + Math.pow(Math.abs(y) / 44, 0.52); return clamp((1 - v) * 7, 0, 1); },
  scoppio: (_x, _y, r, a) => { const k = ((a / TAU + 1) % 1) * 13, i = Math.floor(k), f = k - i, A = 60 + 60 * noise(i * 3 + 1), tip = Math.pow(1 - Math.abs(f * 2 - 1), 1.15), R = 44 + (A - 44) * tip; return clamp((R - r) * 0.8, 0, 1); },
  cupola: (x, y, r) => { if (r > 122) return 0; const e = Math.pow(r / 122, 5), s = 27, q = (x * 0.57735 - y / 3) / s * 1.5, w = (y * 2 / 3) / s * 1.5, cx = q, cz = w, cy = -cx - cz; let rx = Math.round(cx), ry = Math.round(cy), rz = Math.round(cz); const dx = Math.abs(rx - cx), dy = Math.abs(ry - cy), dz = Math.abs(rz - cz); if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry; const m = Math.max(Math.abs(cx - rx), Math.abs(cy - ry), Math.abs(cz - rz)); const line = clamp((m - 0.455) * 26, 0, 1); return clamp(122 - r, 0, 1) * clamp(e * 0.6 + 0.04 + line * (0.14 + 0.45 * e) + (r > 118 ? 0.4 : 0), 0, 1); },
  spirale: (_x, _y, r, a) => { if (r > 122 || r < 10) return 0; const p = a * 3 + Math.log(r / 10) * 5.2, v = Math.pow(0.5 + 0.5 * Math.cos(p), 5); return v * clamp((122 - r) / 60, 0, 1) * clamp((r - 10) / 14, 0, 1); },
};
const DRAWN: Record<string, (c: Ctx) => void> = {
  nube: (c) => { const B: [number, number, number][] = [[-34, 18, 46], [32, 22, 44], [-8, -26, 50], [40, -16, 34], [-46, -14, 32]]; c.fillStyle = '#9a9a9a'; for (const [x, y, r] of B) c.fill(circ(x, y, r)); c.fillStyle = '#d2d2d2'; for (const [x, y, r] of B) c.fill(circ(x - r * 0.12, y - r * 0.16, r * 0.8)); c.fillStyle = '#ffffff'; for (const [x, y, r] of B) c.fill(circ(x - r * 0.24, y - r * 0.32, r * 0.5)); },
  crepa: (c) => { c.scale(1, 0.32); c.strokeStyle = '#fff'; c.lineJoin = 'miter'; for (let i = 0; i < 11; i++) { let a = (i / 11) * TAU + noise(i) * 0.4, r = 8; c.lineWidth = 11; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); const n = 3 + Math.floor(noise(i + 9) * 2); for (let k = 0; k < n; k++) { r += 26 + noise(i * 7 + k) * 10; a += (noise(i * 5 + k * 3) - 0.5) * 0.5; c.lineTo(Math.cos(a) * Math.min(r, 120), Math.sin(a) * Math.min(r, 120)); c.stroke(); c.lineWidth *= 0.7; } } },
  quadrante: (c) => { c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 5; c.stroke(circ(0, 0, 118)); c.lineWidth = 2; c.stroke(circ(0, 0, 104)); c.stroke(circ(0, 0, 62)); for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, b = i % 5 === 0; c.lineWidth = b ? 6 : 2; c.beginPath(); c.moveTo(Math.cos(a) * (b ? 84 : 95), Math.sin(a) * (b ? 84 : 95)); c.lineTo(Math.cos(a) * 103, Math.sin(a) * 103); c.stroke(); } for (let i = 0; i < 12; i++) { c.save(); c.rotate((i / 12) * TAU); c.beginPath(); c.moveTo(0, -80); c.lineTo(5, -70); c.lineTo(0, -60); c.lineTo(-5, -70); c.fill(); c.restore(); } },
};
export const BIG = [...Object.keys(SHAPES), ...Object.keys(DRAWN)];
export function ensureEffects(s: Phaser.Scene) {
  if (s.textures.exists('fx2')) return; const cv = canvas(Q * 4, Q * Math.ceil(BIG.length / 4)), c = cv.getContext('2d')!;
  BIG.forEach((k, i) => {
    const X = (i % 4) * Q, Y = Math.floor(i / 4) * Q, f = SHAPES[k];
    if (f) { const im = c.createImageData(Q, Q), d = im.data; for (let y = 0, p = 0; y < Q; y++) for (let x = 0; x < Q; x++, p += 4) { const dx = x - HALF + 0.5, dy = y - HALF + 0.5, r = Math.hypot(dx, dy); if (r > 127) continue; const v = f(dx, dy, r, Math.atan2(dy, dx)); d[p] = d[p + 1] = d[p + 2] = 255; d[p + 3] = clamp(v, 0, 1) * 255; } c.putImageData(im, X, Y); }
    else { c.save(); c.beginPath(); c.rect(X, Y, Q, Q); c.clip(); c.translate(X + HALF, Y + HALF); c.lineCap = c.lineJoin = 'round'; DRAWN[k](c); c.restore(); }
  });
  const t = s.textures.addCanvas('fx2', cv)!; BIG.forEach((k, i) => t.add(k, 0, (i % 4) * Q, Math.floor(i / 4) * Q, Q, Q));
}
