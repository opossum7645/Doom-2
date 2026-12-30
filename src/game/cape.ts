import type Phaser from 'phaser';
import { clamp, hex, mix } from '../core/math';
import { INK } from '../art/paint';

/** Mantello pesante, diviso in lembi appuntiti: insegue il corpo con un attimo di ritardo, come se galleggiasse. */
export class Cape {
  p: { x: number; y: number; px: number; py: number }[] = []; t = 0; n = 8; init = false;
  c0: number; c1: number; hem: number; ink = hex(INK);
  constructor(public g: Phaser.GameObjects.Graphics, cloth: string, hem: string, public seg = 11.5, public w0 = 9, public w1 = 27) {
    this.c0 = hex(cloth); this.c1 = hex(mix(cloth, '#0c0518', 0.55)); this.hem = hex(hem); for (let i = 0; i < this.n; i++) this.p.push({ x: 0, y: 0, px: 0, py: 0 });
  }
  update(dt: number, x: number, y: number, f: number, vx: number, floor: number) {
    this.t += dt; const P = this.p; if (!this.init || Math.hypot(P[0].x - x, P[0].y - y) > 160) { P.forEach((q, i) => { q.x = q.px = x - f * i * 3; q.y = q.py = y + i * this.seg; }); this.init = true; }
    const h = Math.min(dt, 1 / 40), wind = -f * (150 + Math.sin(this.t * 2.1) * 70 + Math.sin(this.t * 5.3) * 45) - vx * 1.1;
    for (let i = 1; i < this.n; i++) { const q = P[i], u = i / this.n, ax = wind * (0.6 + u) + Math.sin(this.t * 6 - i * 0.9) * 130 * u, ay = 1150 - Math.min(Math.abs(vx), 640) * 1.0 * u; const nx = q.x + (q.x - q.px) * 0.955 + ax * h * h, ny = q.y + (q.y - q.py) * 0.95 + ay * h * h; q.px = q.x; q.py = q.y; q.x = nx; q.y = ny; }
    P[0].x = P[0].px = x; P[0].y = P[0].py = y;
    for (let k = 0; k < 4; k++) for (let i = 1; i < this.n; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - this.seg) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * 0.5; a.y += dy * e * 0.5; b.x -= dx * e * 0.5; b.y -= dy * e * 0.5; } if (b.y > floor - 2) b.y = floor - 2; if (b.y < y - 26) b.y = y - 26; const lim = x + f * 5; if (f > 0 ? b.x > lim : b.x < lim) b.x = lim; }
  }
  draw(f: number, alpha = 1) {
    const g = this.g, P = this.p, L: { x: number; y: number }[] = [], R: { x: number; y: number }[] = [], n = this.n;
    for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, u = i / (n - 1), w = this.w0 + (this.w1 - this.w0) * Math.pow(u, 0.8) + Math.sin(this.t * 5 - i) * 1.6 * u; L.push({ x: P[i].x + (dy / d) * w * f * 0.35, y: P[i].y - (dx / d) * w * f * 0.35 }); R.push({ x: P[i].x - (dy / d) * w * f, y: P[i].y + (dx / d) * w * f }); }
    // lembi appuntiti, ognuno con il suo ritardo
    const tail: { x: number; y: number }[] = [], a = L[n - 1], b = R[n - 1], dx = P[n - 1].x - P[n - 2].x, dy = P[n - 1].y - P[n - 2].y, d = Math.hypot(dx, dy) || 1;
    for (let i = 1; i < 8; i++) { const u = i / 8, o = [13, 4, 17, 5, 15, 4, 11][i - 1] + Math.sin(this.t * 3.2 + i * 0.9) * 2; tail.push({ x: a.x + (b.x - a.x) * u + (dx / d) * o, y: a.y + (b.y - a.y) * u + (dy / d) * o }); }
    const poly = [...L, ...tail, ...[...R].reverse()] as Phaser.Math.Vector2[];
    g.fillStyle(this.c0, alpha).fillPoints(poly, true);
    for (let i = 0; i < n - 1; i++) { const u = clamp(i / n, 0, 1); g.fillStyle(this.c1, alpha * (0.2 + u * 0.55)); const m = (q: typeof L, r: typeof L, j: number, k: number) => ({ x: q[j].x + (r[j].x - q[j].x) * k, y: q[j].y + (r[j].y - q[j].y) * k }); for (const [k0, k1] of [[0, 0.22], [0.46, 0.66]]) { const p0 = m(L, R, i, k0), p1 = m(L, R, i, k1), p2 = m(L, R, i + 1, k1), p3 = m(L, R, i + 1, k0); g.fillPoints([p0, p1, p2, p3] as Phaser.Math.Vector2[], true); } }
    // un risvolto di fodera ruggine, visibile solo verso l'orlo
    { const q = (k: number, w: number) => ({ x: L[n - 2].x + (R[n - 2].x - L[n - 2].x) * k + (P[n - 1].x - P[n - 2].x) * w, y: L[n - 2].y + (R[n - 2].y - L[n - 2].y) * k + (P[n - 1].y - P[n - 2].y) * w }), a0 = q(0.24, 0.2), a1 = q(0.46, 0.2); g.fillStyle(this.hem, alpha * 0.5).fillPoints([a0, a1, tail[3], tail[2], tail[1]] as Phaser.Math.Vector2[], true); }
    g.lineStyle(2.4, this.ink, alpha).strokePoints(poly, true);
    g.lineStyle(1.5, this.hem, alpha).strokePoints([L[n - 1], ...tail, R[n - 1]] as Phaser.Math.Vector2[], false);
  }
}
