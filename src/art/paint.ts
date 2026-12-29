import { mix, rgba } from '../core/math';

export type Ctx = CanvasRenderingContext2D;
/** Pezzo dipinto: canvas + perno, in unità di gioco. */
export interface Part { c: HTMLCanvasElement; ox: number; oy: number; w: number; h: number; s: number }
export const INK = '#160d22';

export function canvas(w: number, h: number) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
export function part(w: number, h: number, ox: number, oy: number, draw: (c: Ctx) => void, s = 2.4): Part {
  const cv = canvas(w * s, h * s), c = cv.getContext('2d')!;
  c.scale(s, s); c.translate(ox, oy); c.lineJoin = 'round'; c.lineCap = 'round';
  draw(c);
  return { c: cv, ox, oy, w, h, s };
}
type Pt = [number, number];
/** Curva chiusa morbida fra punti (Catmull-Rom → Bézier). */
export function blob(pts: Pt[], t = 1): Path2D {
  const p = new Path2D(), n = pts.length;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n], k = t / 6;
    p.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]);
  }
  p.closePath(); return p;
}
export function poly(pts: Pt[], close = true): Path2D { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); if (close) p.closePath(); return p; }
export function circ(x: number, y: number, r: number, ry = r): Path2D { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, Math.PI * 2); return p; }
export function rr(x: number, y: number, w: number, h: number, r: number): Path2D { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
/** Arto rastremato che scende dal perno. */
export function limb(len: number, w0: number, w1: number): Path2D {
  return blob([[-w0 / 2, 0], [0, -w0 * 0.42], [w0 / 2, 0], [(w0 * 0.4 + w1 * 0.6) / 2 + 0.6, len * 0.55], [w1 / 2, len], [0, len + w1 * 0.3], [-w1 / 2, len], [-(w0 * 0.4 + w1 * 0.6) / 2, len * 0.55]]);
}
export interface Cel { lw?: number; dark?: string; light?: string; sh?: number; rim?: string; metal?: boolean; ink?: string; y0?: number; y1?: number }
/** Riempimento "cel" premium: gradiente, ombra a falce, luce di taglio, contorno inchiostro. */
export function cel(c: Ctx, p: Path2D, base: string, o: Cel = {}) {
  const dark = o.dark ?? mix(base, '#1b0f35', 0.52), light = o.light ?? mix(base, '#fff3d6', 0.42), sh = o.sh ?? 3;
  const y0 = o.y0 ?? -30, y1 = o.y1 ?? 34;
  const g = c.createLinearGradient(-6, y0, 6, y1);
  if (o.metal) { g.addColorStop(0, light); g.addColorStop(0.3, base); g.addColorStop(0.5, dark); g.addColorStop(0.62, mix(base, light, 0.5)); g.addColorStop(1, dark); }
  else { g.addColorStop(0, mix(base, light, 0.5)); g.addColorStop(0.55, base); g.addColorStop(1, mix(base, dark, 0.6)); }
  c.fillStyle = g; c.fill(p);
  c.save(); c.clip(p);
  const outside = (dx: number, dy: number, col: string) => {
    c.save(); c.translate(dx, dy); const q = new Path2D(); q.rect(-600, -600, 1200, 1200); q.addPath(p);
    c.fillStyle = col; c.fill(q, 'evenodd'); c.restore();
  };
  outside(sh, -sh * 0.8, rgba(dark, 0.62));
  outside(-sh * 0.42, sh * 0.5, rgba(o.rim ?? light, 0.8));
  c.restore();
  const lw = o.lw ?? 2.2;
  if (lw) { c.strokeStyle = o.ink ?? INK; c.lineWidth = lw; c.stroke(p); }
}
export function glow(c: Ctx, x: number, y: number, r: number, col: string, a = 0.9) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a * 0.42)); g.addColorStop(1, rgba(col, 0));
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
/** Dettaglio luminoso: tratto di energia con cuore bianco. */
export function neon(c: Ctx, p: Path2D, col: string, w = 1.6, blur = 5) {
  c.save(); c.shadowColor = col; c.shadowBlur = blur * 2.4; c.strokeStyle = col; c.lineWidth = w; c.stroke(p); c.shadowBlur = 0;
  c.strokeStyle = mix(col, '#ffffff', 0.7); c.lineWidth = w * 0.42; c.stroke(p); c.restore();
}
export function line(c: Ctx, p: Path2D, col: string, w = 1) { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); }
export function shine(c: Ctx, x: number, y: number, w: number, h: number, a = 0.6, rot = -0.5) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); c.fill(); c.restore();
}
