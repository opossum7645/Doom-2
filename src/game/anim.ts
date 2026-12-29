import type { Rig } from '../art/rig';
import { clamp, lerp } from '../core/math';

/** Angoli: positivo = l'arto va indietro, negativo = in avanti. Il busto positivo si piega in avanti. */
export function locomotion(r: Rig, ph: number, sp: number, t: number, heavy = 1) {
  const b = Math.sin(t * 2.3), k = sp;
  if (k < 0.05) {
    r.k = 12; r.set('hips', 0, 0, 1 + b * 0.8); r.set('torso', 0.03 + b * 0.018); r.set('head', -0.02 - b * 0.02);
    r.set('legN1', 0.12); r.set('legN2', 0.06); r.set('legF1', -0.2); r.set('legF2', 0.12); r.set('armN1', 0.14 + b * 0.04); r.set('armN2', -0.42); r.set('armF1', -0.16 - b * 0.04); r.set('armF2', -0.5); return;
  }
  r.k = 24; const s = Math.sin(ph), s2 = Math.sin(ph + Math.PI), A = lerp(0.45, 0.92, k);
  r.set('hips', 0, 0, -Math.abs(Math.cos(ph)) * 4.5 * heavy * k + 2); r.set('torso', lerp(0.07, 0.24, k) + Math.sin(ph * 2) * 0.03); r.set('head', -lerp(0.03, 0.14, k));
  r.set('legN1', s * A - 0.12); r.set('legN2', 0.18 + clamp(Math.sin(ph + 1.1), 0, 1) * 1.25 * k); r.set('legF1', s2 * A - 0.12); r.set('legF2', 0.18 + clamp(Math.sin(ph + Math.PI + 1.1), 0, 1) * 1.25 * k);
  r.set('armN1', s2 * A * 0.95 + 0.1); r.set('armN2', -0.95 * k - 0.2); r.set('armF1', s * A * 0.95); r.set('armF2', -1.0 * k - 0.2);
}
export function airborne(r: Rig, vy: number, flip = 0) {
  r.k = 18; const up = vy < -60;
  r.set('hips', flip); r.set('torso', up ? 0.12 : 0.05); r.set('head', up ? -0.16 : 0.12);
  if (up) { r.set('legN1', 0.42); r.set('legN2', 0.55); r.set('legF1', -0.85); r.set('legF2', 1.15); r.set('armN1', 0.75); r.set('armN2', -0.55); r.set('armF1', -1.1); r.set('armF2', -0.5); }
  else { r.set('legN1', 0.22); r.set('legN2', 0.42); r.set('legF1', -0.45); r.set('legF2', 0.6); r.set('armN1', 1.15); r.set('armN2', -0.35); r.set('armF1', -1.75); r.set('armF2', -0.3); }
}
export type Pose = 'idle' | 'walk' | 'run' | 'windup' | 'strike' | 'throw' | 'cast' | 'raise' | 'slam' | 'guard' | 'tired' | 'fly' | 'dash' | 'roar' | 'kneel' | 'jump' | 'spin' | 'point' | 'none';
/** Pose dei custodi: attesa, carica, colpo, magia, stanchezza... */
export function bossPose(r: Rig, p: Pose, t: number, ph: number) {
  const b = Math.sin(t * 2.2), S = (a: [string, number][], k = 14) => { r.k = k; for (const [n, v] of a) r.set(n, v); };
  switch (p) {
    case 'walk': locomotion(r, ph, 0.45, t); break; case 'run': locomotion(r, ph, 1, t); break; case 'jump': airborne(r, -200); break;
    case 'windup': r.set('hips', 0, 0, 7); S([['torso', -0.24], ['head', 0.14], ['armN1', 2.5], ['armN2', -0.7], ['armF1', -0.5], ['armF2', -0.9], ['legN1', 0.34], ['legN2', 0.4], ['legF1', -0.55], ['legF2', 0.5]], 12); break;
    case 'strike': r.set('hips', 0, 9, 5); S([['torso', 0.4], ['head', -0.22], ['armN1', -1.5], ['armN2', -0.12], ['armF1', 0.8], ['armF2', -0.7], ['legN1', 0.72], ['legN2', 0.2], ['legF1', -0.8], ['legF2', 0.6]], 34); break;
    case 'throw': r.set('hips', 0, 5, 2); S([['torso', 0.28], ['head', -0.1], ['armN1', -1.35], ['armN2', -0.1], ['armF1', 0.5], ['armF2', -0.8], ['legN1', 0.45], ['legN2', 0.2], ['legF1', -0.5], ['legF2', 0.4]], 28); break;
    case 'cast': r.set('hips', 0, 0, b * 2); S([['torso', -0.05], ['head', 0], ['armN1', -1.5 + b * 0.08], ['armN2', -0.3], ['armF1', -1.75 - b * 0.08], ['armF2', -0.2], ['legN1', 0.2], ['legN2', 0.1], ['legF1', -0.25], ['legF2', 0.2]]); break;
    case 'raise': r.set('hips', 0, 0, -3 + b); S([['torso', -0.12], ['head', -0.2], ['armN1', -2.75 + b * 0.05], ['armN2', -0.18], ['armF1', -2.95 - b * 0.05], ['armF2', -0.1], ['legN1', 0.12], ['legN2', 0.1], ['legF1', -0.16], ['legF2', 0.1]]); break;
    case 'slam': r.set('hips', 0, 6, 13); S([['torso', 0.62], ['head', -0.3], ['armN1', -0.95], ['armN2', -0.05], ['armF1', -1.15], ['armF2', -0.05], ['legN1', 0.55], ['legN2', 0.75], ['legF1', -0.9], ['legF2', 1.1]], 36); break;
    case 'guard': r.set('hips', 0, 0, 6); S([['torso', 0.1], ['head', 0.06], ['armN1', -1.1], ['armN2', -0.9], ['armF1', -0.8], ['armF2', -1], ['legN1', 0.36], ['legN2', 0.35], ['legF1', -0.5], ['legF2', 0.6]]); break;
    case 'tired': r.set('hips', 0, 0, 13 + Math.sin(t * 5) * 1.6); S([['torso', 0.5 + Math.sin(t * 5) * 0.05], ['head', 0.34], ['armN1', -0.42], ['armN2', -0.1], ['armF1', -0.55], ['armF2', -0.1], ['legN1', 0.3], ['legN2', 0.8], ['legF1', -0.85], ['legF2', 1.2]], 9); break;
    case 'fly': r.set('hips', 0.1, 0, b * 5); S([['torso', 0.16], ['head', -0.1], ['armN1', 0.55 + b * 0.1], ['armN2', -0.3], ['armF1', -0.3 - b * 0.1], ['armF2', -0.35], ['legN1', 0.35], ['legN2', 0.3], ['legF1', 0.1], ['legF2', 0.55]]); break;
    case 'dash': r.set('hips', 0.5, 0, 4); S([['torso', 0.45], ['head', -0.55], ['armN1', 1.4], ['armN2', -0.1], ['armF1', 1], ['armF2', -0.2], ['legN1', 0.6], ['legN2', 0.35], ['legF1', 0.2], ['legF2', 0.7]], 30); break;
    case 'roar': r.set('hips', 0, 0, 5 + Math.sin(t * 40) * 1.2); S([['torso', -0.3], ['head', -0.35], ['armN1', 1.05], ['armN2', -0.9], ['armF1', -1.05], ['armF2', -0.9], ['legN1', 0.45], ['legN2', 0.3], ['legF1', -0.5], ['legF2', 0.35]]); break;
    case 'kneel': r.set('hips', 0, 0, 24); S([['torso', 0.55], ['head', 0.5], ['armN1', -0.5], ['armN2', -0.15], ['armF1', -0.75], ['armF2', -0.1], ['legN1', 0.35], ['legN2', 1.5], ['legF1', -1.25], ['legF2', 1.3]], 8); break;
    case 'spin': r.set('hips', t * 16); S([['torso', 0.3], ['legN1', -1.3], ['legN2', 1.7], ['legF1', -1.5], ['legF2', 1.8], ['armN1', -0.9], ['armN2', -1.2], ['armF1', -1.1], ['armF2', -1.2]], 60); break;
    case 'point': r.set('hips', 0, 0, b); S([['torso', 0.02], ['head', -0.06], ['armN1', 0.5], ['armN2', -1.3], ['armF1', -1.62], ['armF2', 0.02], ['legN1', 0.2], ['legN2', 0.05], ['legF1', -0.22], ['legF2', 0.08]]); break;
    default: locomotion(r, ph, 0, t);
  }
}
