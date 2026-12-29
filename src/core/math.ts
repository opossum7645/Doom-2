export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Avvicinamento esponenziale indipendente dal frame rate. */
export const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt));
export const sign = (v: number) => (v < 0 ? -1 : 1);
export const smooth = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeBack = (t: number) => { t = clamp(t, 0, 1) - 1; return t * t * (2.7 * t + 1.7) + 1; };
export const approach = (v: number, to: number, d: number) => (v < to ? Math.min(v + d, to) : Math.max(v - d, to));
export type Rng = () => number;
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(a: readonly T[]) => a[(Math.random() * a.length) | 0];
export const hex = (c: string) => parseInt(c.slice(1), 16);
export function mix(a: string, b: string, t: number): string {
  const A = hex(a), B = hex(b);
  const m = (s: number) => Math.round(lerp((A >> s) & 255, (B >> s) & 255, t)) << s;
  return '#' + (m(16) | m(8) | m(0)).toString(16).padStart(6, '0');
}
export function rgba(c: string, a: number) { const h = hex(c); return `rgba(${h >> 16},${(h >> 8) & 255},${h & 255},${a})`; }
