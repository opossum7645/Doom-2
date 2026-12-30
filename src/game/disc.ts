import type Phaser from 'phaser';
import { sfx, vibrate } from '../core/audio';
import { clamp, damp, hex, lerp, rand, sign } from '../core/math';
import { has, trib } from '../core/realm';
import type { Target } from './entities';
import type { Hero } from './hero';

/**
 * Il Disco Nero: un piccolo sole spento che obbedisce ai gesti del re. Orvane non mena fendenti, comanda.
 * Ogni mossa è una riga: quanto dura, quando ferisce, che area copre e come spinge.
 */
export interface Move { dur: number; a0: number; a1: number; next: number; dmg: number; w: number; h: number; ox: number; oy: number; kb: number; up: number; stop: number; lunge: number; big?: boolean }
export const MOVES: Record<string, Move> = {
  uno: { dur: 0.29, a0: 0.04, a1: 0.145, next: 0.18, dmg: 8, w: 112, h: 92, ox: 44, oy: -44, kb: 130, up: 0, stop: 0.045, lunge: 190 },
  due: { dur: 0.3, a0: 0.04, a1: 0.145, next: 0.185, dmg: 8, w: 116, h: 112, ox: 46, oy: -54, kb: 130, up: -90, stop: 0.045, lunge: 200 },
  tre: { dur: 0.36, a0: 0.06, a1: 0.2, next: 0.24, dmg: 11, w: 160, h: 74, ox: 72, oy: -40, kb: 210, up: 0, stop: 0.055, lunge: 240 },
  sole: { dur: 0.56, a0: 0.22, a1: 0.34, next: 0.44, dmg: 24, w: 176, h: 150, ox: 74, oy: -62, kb: 430, up: -300, stop: 0.1, lunge: 150, big: true },
  aria: { dur: 0.31, a0: 0.035, a1: 0.2, next: 0.21, dmg: 7, w: 158, h: 128, ox: 6, oy: -44, kb: 110, up: -170, stop: 0.04, lunge: 0 },
  picchiata: { dur: 0.42, a0: 0.08, a1: 0.23, next: 0.34, dmg: 14, w: 142, h: 150, ox: 36, oy: -34, kb: 260, up: 420, stop: 0.08, lunge: 0, big: true },
  alba: { dur: 0.34, a0: 0.02, a1: 0.21, next: 0.26, dmg: 10, w: 122, h: 168, ox: 34, oy: -78, kb: 40, up: -640, stop: 0.06, lunge: 0 },
  reciso: { dur: 0.29, a0: 0, a1: 0.24, next: 0.2, dmg: 12, w: 132, h: 92, ox: 10, oy: -44, kb: 90, up: -130, stop: 0.05, lunge: 0 },
};
interface Flight { x: number; y: number; vx: number; t: number; back: boolean; hit: Set<Target>; dy: number; r: number }
export class Disc {
  x = 0; y = 0; r = 11; rot = 0; heat = 0; trail: { x: number; y: number; r: number }[] = []; fly: Flight[] = []; init = false;
  constructor(public h: Hero) {}
  /** Dove si trova il Disco in ogni istante della mossa: sono queste curve a dare il gesto. */
  private path(m: string, k: number): [number, number, number] {
    const arc = (a0: number, a1: number, R: number, cx = 12, cy = -48): [number, number] => { const e = 1 - (1 - clamp(k * 1.5, 0, 1)) ** 3, a = lerp(a0, a1, e); return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; };
    switch (m) {
      case 'uno': { const [x, y] = arc(-2.2, 0.95, 74); return [x, y, 17]; }
      case 'due': { const [x, y] = arc(1.7, -1.75, 82); return [x, y, 17]; }
      case 'tre': { const e = Math.sin(Math.min(1, k * 1.35) * Math.PI * 0.62); return [18 + e * 122, -44 + Math.sin(k * 6) * 4, 19]; }
      case 'sole': { if (k < 0.27) return [lerp(20, 46, k / 0.27), lerp(-90, -168, k / 0.27), lerp(18, 46, k / 0.27)]; const e = Math.min(1, (k - 0.27) / 0.16); return [lerp(46, 88, e), lerp(-168, -40, e * e), lerp(46, 58, e) * (k > 0.6 ? 1 - (k - 0.6) * 1.9 : 1)]; }
      case 'aria': { const a = -2 + k * 7.4; return [Math.cos(a) * 72, -46 + Math.sin(a) * 34, 17]; }
      case 'picchiata': { const [x, y] = arc(-2.3, 1.45, 86, 14, -40); return [x, y, 26]; }
      case 'alba': { const [x, y] = arc(1.5, -1.65, 104, 0, -62); return [x, y, 22]; }
      default: return [46 - k * 20, -44, 21];
    }
  }
  update(dt: number) {
    const h = this.h, s = h.s, f = h.facing; if (!this.init) { this.init = true; this.x = h.x; this.y = h.y - 60; }
    let tx = h.x - f * 32, ty = h.y - 92 + Math.sin(h.t * 2.6) * 5, tr = 11, k = 15; const m = h.atk ? h.move : '';
    if (m) { const [px, py, r] = this.path(m, clamp(h.atkT / MOVES[m].dur, 0, 1)); tx = h.x + px * f; ty = h.y + py; tr = r; k = 90; }
    else if (h.plunge) { tx = h.x; ty = h.y + 12; tr = 30; k = 60; } else if (h.charge > 0.14) { const p = h.rig.at('armF2', 0, 26), q = Math.min(1, h.charge / 0.4); tx = p.x + f * 16; ty = p.y - 4; tr = 11 + q * 13; k = 26; }
    else if (h.pose || h.castT > 0) { tx = h.x - f * 40; ty = h.y - 104; }
    this.x = damp(this.x, tx, k, dt); this.y = damp(this.y, ty, k, dt); this.r = damp(this.r, tr, m ? 60 : 14, dt); this.rot += dt * (m || this.fly.length ? 16 : h.charge > 0.14 ? 12 : 2.2); this.heat = damp(this.heat, m || h.plunge || h.charge > 0.38 ? 1 : 0, 12, dt);
    if (dt > 0) { this.trail.unshift({ x: this.x, y: this.y, r: this.r }); if (this.trail.length > 9) this.trail.pop(); }
    for (const q of [...this.fly]) this.stepFlight(q, dt); this.draw(s.fx.gN, s.fx.gA);
  }
  private draw(n: Phaser.GameObjects.Graphics, a: Phaser.GameObjects.Graphics) {
    const h = this.h; if (!h.alive || !h.rig.root.visible) return; const [c0, c1] = h.discCol();
    if (this.heat > 0.12 && this.trail.length > 2) for (let i = 1; i < this.trail.length; i++) { const p = this.trail[i - 1], q = this.trail[i], u = 1 - i / this.trail.length; if (Math.hypot(p.x - q.x, p.y - q.y) < 2) continue; a.lineStyle(q.r * 1.9 * u, c0, 0.42 * u * this.heat).lineBetween(p.x, p.y, q.x, q.y); a.lineStyle(q.r * 0.8 * u, c1, 0.6 * u * this.heat).lineBetween(p.x, p.y, q.x, q.y); }
    if (!this.fly.length) this.sun(n, a, this.x, this.y, this.r * h.rig.scale / 0.88, 0.7 + this.heat * 0.3); for (const q of this.fly) this.sun(n, a, q.x, q.y, q.r, 1);
  }
  /** Disco nero con la corona di lingue: identico in mano, in volo e quando cresce. */
  private sun(n: Phaser.GameObjects.Graphics, a: Phaser.GameObjects.Graphics, x: number, y: number, r: number, k: number) {
    if (r < 2) return; const [c0, c1] = this.h.discCol(), N = r > 30 ? 14 : 9; a.fillStyle(c0, 0.16 * k).fillCircle(x, y, r * 1.75);
    for (let i = 0; i < N; i++) { const g = (i / N) * 6.283 + this.rot, L = r * (1.42 + 0.26 * Math.sin(i * 2.4 + this.rot * 1.7)), w = 0.24; a.fillStyle(i % 2 ? c0 : c1, 0.85 * k).fillTriangle(x + Math.cos(g - w) * r * 0.98, y + Math.sin(g - w) * r * 0.98, x + Math.cos(g + 0.16) * L, y + Math.sin(g + 0.16) * L, x + Math.cos(g + w) * r * 0.98, y + Math.sin(g + w) * r * 0.98); }
    n.fillStyle(c1, 1).fillCircle(x, y, r * 1.1); n.fillStyle(0x12081f, 1).fillCircle(x, y, r); n.lineStyle(Math.max(1, r * 0.07), c0, 0.55).beginPath(); n.arc(x, y, r * 0.72, this.rot, this.rot + 2.1); n.strokePath();
  }
  /** Il lancio: va, si ferma, torna. Colpire di nuovo lo richiama subito in mano. */
  throw() {
    const h = this.h, f = h.facing, twin = has('gemelli'), g = h.boon('disco'); for (const d of twin ? [-1, 1] : [0]) this.fly.push({ x: h.x + f * 34, y: h.y - 50 + d * 16, vx: f * 980, t: 0, back: false, hit: new Set(), dy: d * 95, r: (has('ritorno') ? 27 : 20) * (g ? 1.7 : 1) });
    h.castT = 0.2; h.castPose = 'lance'; h.b.vx = -f * 130; h.s.fx.hit(h.x + f * 40, h.y - 50, f, h.skin.glow); h.s.fx.ring(h.x + f * 30, h.y - 50, 60, h.skin.hem, 0.22, 8); sfx('disco'); vibrate(14);
  }
  recall() { this.fly = []; }
  private stepFlight(q: Flight, dt: number) {
    const h = this.h, s = h.s; q.t += dt; const tw = this.fly.length > 1 ? 0.62 : 1;
    if (!q.back) { q.vx *= Math.exp(-3.1 * dt); q.x += q.vx * dt; q.y += q.dy * dt * Math.max(0, 1 - q.t * 2.4); if (q.t > 0.44 || s.phys.solidAt(q.x + sign(q.vx) * q.r, q.y)) { q.back = true; q.hit.clear(); q.t = 0; } }
    else { const dx = h.x - q.x, dy = h.y - 50 - q.y, d = Math.hypot(dx, dy) || 1, v = 300 + q.t * 2600; q.x += (dx / d) * v * dt; q.y += (dy / d) * v * dt; if (d < 36 || q.t > 1.4) { this.fly.splice(this.fly.indexOf(q), 1); this.x = q.x; this.y = q.y; this.r = 18; sfx('presa'); s.fx.ring(h.x, h.y - 50, 44, h.skin.glow, 0.18, 6); return; } }
    if (Math.random() < 0.8) s.fx.burst(q.x, q.y, { n: 1, tex: 'glow', col: [h.skin.hem, h.skin.glow], sp: [0, 30], s0: q.r * 0.05, life: [0.12, 0.26], a: 0.6 }); const R = q.r + 9;
    for (const t of s.targets()) { if (t.dead || q.hit.has(t) || Math.abs(t.x - q.x) > t.w / 2 + R || q.y < t.y - t.h - R || q.y > t.y + R) continue; q.hit.add(t); const dir = sign(q.back ? h.x - q.x : q.vx), was = t.dead, d = t.hurt((q.back ? 11 : 17) * tw * h.dmgMul * (h.boon('disco') ? 2 : 1), { dir, kb: q.back && has('ritorno') ? 460 : 120, up: q.back && has('ritorno') ? -160 : 0, src: 'dardo' }); if (d > 0) { s.fx.hit(t.x, clamp(q.y, t.y - t.h, t.y), dir, h.skin.glow); s.hitstop = Math.max(s.hitstop, 0.035); s.fx.shake(3); sfx('hit'); vibrate(8); if (!was && t.dead) h.stats.disc++; } else { q.back = true; q.t = 0; q.hit.add(t); } }
    for (const p of s.shots) if (!p.hero && !p.o.hard && !p.o.big && !p.o.boom && Math.hypot(p.x - q.x, p.y - q.y) < R + 8) { p.kill(); h.gainCrown(0.01); } s.smash(q.x - R, q.y - R, R * 2, R * 2, h.strT > 0);
  }
  /** Scia di luce dedicata a ogni mossa, oltre a quella del Disco. */
  gesture(m: string) {
    const h = this.h, fx = h.s.fx, f = h.facing, x = h.x + f * 12, y = h.y - 48, c = h.strT > 0 ? '#ffb03a' : h.skin.hem;
    if (m === 'uno') fx.slash(x, y, 92, -2.2, 0.95, f, c, 0.2, 0.34); else if (m === 'due') fx.slash(x, y, 100, 1.7, -1.7, f, c, 0.2, 0.34); else if (m === 'alba') fx.slash(h.x, y - 12, 122, 1.5, -1.6, f, c, 0.26, 0.4); else if (m === 'picchiata') fx.slash(x, y + 8, 104, -2.3, 1.45, f, c, 0.24, 0.44);
    else if (m === 'aria') { fx.slash(h.x, y + 2, 90, -2, 1.4, f, c, 0.2, 0.3); fx.slash(h.x, y + 2, 90, -2, 1.4, -f, c, 0.24, 0.3); }
    else if (m === 'tre') { const c0 = hex(c); fx.spr('urto', x + f * 120, y, c, { t: 0.24, r: 12, r1: 58, sx: 0.4, hold: 0.2 }); fx.timedFx(0.22, (g, _n, k) => { const L = 150 * Math.min(1, k * 3), q = 24 * (1 - k); for (const [cc, w] of [[0x1a0c2c, 1.35], [c0, 1], [0xffffff, 0.36]] as const) _n.fillStyle(cc, (cc === 0x1a0c2c ? 0.6 : 1) * (1 - k * k)).fillPoints([{ x, y: y - q * w }, { x: x + f * L, y: y + 2 }, { x, y: y + q * w }, { x: x + f * L * 0.25, y: y + 2 }] as never, true); }); }
  }
  /** Il Sole Nero tocca terra: il mondo si oscura per un battito e la luce esce dal bordo. */
  crash() {
    const h = this.h, s = h.s, f = h.facing, x = h.x + f * 88, y = s.floorAt(x, h.y - 40), low = Math.abs(y - h.y) < 60, Y = low ? y : h.y, c0 = hex(h.skin.hem), c1 = hex(h.skin.glow); sfx('sole'); s.fx.shake(9); vibrate(24); s.fx.spr('corona', x, Y - 40, h.skin.hem, { t: 0.36, r: 50, r1: 128, rot1: 0.5, hold: 0.25 }); s.fx.spr('scoppio', x, Y - 16, h.skin.hem, { t: 0.2, r: 40, r1: 104, sy: 0.6, add: false, hold: 0.25 }); if (low) { s.fx.crack(x, Y + 1, 120, h.skin.hem); s.fx.dust(x, Y, 9); s.fx.burst(x, Y - 4, { n: 10, tex: 'shard', col: [s.wd.ground, s.wd.top], add: false, ang: -1.57, spread: 1.9, sp: [160, 480], g: 1200, s0: 0.36, s1: 0.12, vr: 10, life: [0.4, 0.7], r: 30 }); }
    s.fx.timedFx(0.34, (g, n, k) => { const e = 1 - (1 - k) ** 3, w = 30 + 118 * e; g.lineStyle(13 * (1 - k), c0, 1 - k).strokeEllipse(x, Y - 6, w * 2, w * 0.62); g.lineStyle(5 * (1 - k), 0xffffff, 1 - k).strokeEllipse(x, Y - 6, w * 1.84, w * 0.54); n.fillStyle(0x0a0414, 0.42 * (1 - k)).fillEllipse(x, Y - 4, w * 1.6, 22); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, X = x + u * 92 * (0.6 + e * 0.5), H = (96 - Math.abs(u) * 48) * Math.sin(Math.min(1, k * 1.5) * 3.14); g.fillStyle(i % 2 ? c0 : c1, 0.85 * (1 - k)).fillTriangle(X - 9, Y, X + u * 22, Y - H, X + 9, Y); } });
    for (let i = 0, n = [0, 1, 3][trib(1)]; i < n; i++) s.later(0.08 + i * 0.1, () => s.lampo(x + f * i * 70 + rand(-14, 14), 16 * h.power)); if (has('eco')) s.later(0.24, () => h.echo(x)); void 0;
  }
}
