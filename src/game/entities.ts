import Phaser from 'phaser';
import { clamp, damp, hex, rand, sign } from '../core/math';
import { sfx } from '../core/audio';
import { TILE } from '../sim/physics';
import type { GameScene } from './scene';

export interface HitOpt { dir?: number; kb?: number; up?: number; src?: 'mischia' | 'potere' | 'dardo' | 'corona' | 'sentenza'; pierce?: boolean; stun?: number; big?: boolean }
/** Qualsiasi cosa colpibile dal protagonista. */
export interface Target { x: number; y: number; w: number; h: number; dead: boolean; isBoss?: boolean; hurt(dmg: number, o: HitOpt): number; pull?(x: number, y: number, k: number): void; stunFor?(t: number): void }

export interface ShotOpt { kind?: string; col?: string; r?: number; dmg?: number; life?: number; g?: number; homing?: number; pierce?: boolean; scale?: number; spin?: number; tint?: boolean; bounce?: number; ret?: number; hero?: boolean; wall?: boolean; trail?: boolean; boom?: number; hard?: boolean; big?: boolean; rip?: boolean }
export class Shot {
  im: Phaser.GameObjects.Image; alive = true; t = 0; r: number; hit = new Set<Target>(); tr = 0; ox: number; reflected = false;
  constructor(public s: GameScene, public x: number, public y: number, public vx: number, public vy: number, public o: ShotOpt) {
    this.r = o.r ?? 11; this.ox = x; const tex = o.kind?.includes(':') ? o.kind : 'shots';
    this.im = tex === 'shots' ? s.add.image(x, y, 'shots', o.kind ?? 'orb') : s.add.image(x, y, tex);
    this.im.setScale((o.scale ?? 1) * 0.5).setDepth(46); if (!o.kind || o.kind === 'orb' || o.kind === 'lance' || o.tint) { this.im.setTint(hex(o.col ?? '#ffffff')); if (!o.tint) this.im.setBlendMode(Phaser.BlendModes.ADD); }
  }
  get hero() { return !!this.o.hero; }
  update(dt: number) {
    const o = this.o, s = this.s; this.t += dt; if (this.t > (o.life ?? 4)) return o.boom ? this.pop() : this.kill();
    if (o.homing) { const tg = this.hero ? s.nearest(this.x, this.y, 700) : s.hero.alive ? { x: s.hero.x, y: s.hero.y, h: 76 } : null; if (tg) { const a = Math.atan2(tg.y - tg.h / 2 - this.y, tg.x - this.x), sp = Math.hypot(this.vx, this.vy), c = Math.atan2(this.vy, this.vx); let d = a - c; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = c + clamp(d, -o.homing * dt, o.homing * dt); this.vx = Math.cos(n) * sp; this.vy = Math.sin(n) * sp; } }
    if (o.ret) { const k = this.t / o.ret; if (k > 0.5) { const b = s.boss, tx = b ? b.x : this.ox, ty = b ? b.y - b.h * 0.5 : this.y; const a = Math.atan2(ty - this.y, tx - this.x), sp = 620; this.vx = damp(this.vx, Math.cos(a) * sp, 5, dt); this.vy = damp(this.vy, Math.sin(a) * sp, 5, dt); if (Math.hypot(tx - this.x, ty - this.y) < 50) return this.kill(false); } }
    if (o.g) this.vy += o.g * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    if (o.wall !== false && s.phys.solidAt(this.x, this.y)) {
      if (o.bounce && o.bounce > 0) { o.bounce--; const px = this.x - this.vx * dt; if (s.phys.solidAt(px, this.y)) { this.y -= this.vy * dt; this.vy = -Math.abs(this.vy) * 0.82; if (o.g) this.vy = Math.min(this.vy, -260); } else { this.x = px; this.vx *= -1; } sfx('land'); }
      else return o.boom ? this.pop() : this.kill();
    }
    this.im.setPosition(this.x, this.y); if (o.spin) this.im.rotation += o.spin * dt; else this.im.setRotation(Math.atan2(this.vy, this.vx));
    if (o.trail !== false && (this.tr -= dt) < 0) { this.tr = 0.028; s.fx.burst(this.x, this.y, { n: 1, tex: 'glow', col: o.col ?? '#ffffff', sp: [0, 20], s0: this.r / 22, s1: 0.05, life: [0.14, 0.24], a: 0.55 }); }
    if (this.hero) { for (const t of s.targets()) if (!t.dead && !this.hit.has(t) && Math.abs(t.x - this.x) < t.w / 2 + this.r && this.y > t.y - t.h - this.r && this.y < t.y + this.r) { this.hit.add(t); if (o.rip && t.isBoss) s.boss?.trial?.returned(); if (o.boom) return this.pop(); const d = t.hurt(o.dmg ?? 10, { dir: sign(this.vx), kb: 160, src: 'dardo' }); s.fx.hit(this.x, this.y, sign(this.vx), o.col); sfx(d > 0 ? 'hit' : 'clang'); if (!o.pierce) return this.kill(); } }
    else { const h = s.hero; if (h.shieldT > 0 && Math.hypot(this.x - h.x, this.y - (h.y - 42)) < 84 + this.r && !o.hard) { this.reflect(); return; } if (h.touch(this.x - this.r * 0.7, this.y - this.r * 0.7, this.r * 1.4, this.r * 1.4)) { if (o.boom) return this.pop(); if (h.hurt(o.dmg ?? 10, sign(this.vx)) && !o.big) this.kill(); } }
  }
  reflect() { const h = this.s.hero, t = this.s.nearest(this.x, this.y, 900), sp = Math.max(480, Math.hypot(this.vx, this.vy) * 1.25), a = t ? Math.atan2(t.y - t.h / 2 - this.y, t.x - this.x) : h.facing > 0 ? 0 : Math.PI; this.vx = Math.cos(a) * sp; this.vy = Math.sin(a) * sp; this.t = 0; this.reflected = true; this.o = { ...this.o, hero: true, g: 0, homing: 0, ret: 0, bounce: 0, dmg: 18 * h.powMul * (h.lv('egida') > 1 ? 3 : 1), boom: 0 }; this.s.fx.hit(this.x, this.y, h.facing, '#ff8a5c'); sfx('clang'); h.gainCrown(0.01); }
  pop() { const s = this.s; s.fx.explode(this.x, this.y, this.o.boom!, this.o.col ?? '#ffb03a'); sfx('boom'); s.area(this.x, this.y, this.o.boom!, this.o.dmg ?? 14, this.hero); this.kill(false); }
  kill(fx = true) { if (!this.alive) return; this.alive = false; if (fx) this.s.fx.burst(this.x, this.y, { n: 7, tex: 'streak', col: [this.o.col ?? '#ffffff', '#ffffff'], sp: [90, 320], s0: 0.4, stretch: true, life: [0.12, 0.28] }); this.im.destroy(); }
}

export type ZoneStyle = 'fulmine' | 'scoppio' | 'onda' | 'raggio' | 'spuntone' | 'vortice' | 'sventola' | 'lama';
export interface ZoneOpt { style: ZoneStyle; col: string; delay?: number; life?: number; dmg?: number; hero?: boolean; vx?: number; r?: number; w?: number; h?: number; angle?: number; spin?: number; len?: number; tick?: number; follow?: () => { x: number; y: number }; onFire?: () => void; kb?: number; quiet?: boolean; lift?: number }
/** Area di danno con preavviso leggibile: prima si vede dove colpirà, poi colpisce. */
export class Zone {
  alive = true; t = 0; fired = false; hit = new Set<unknown>(); tickT = 0; x0: number; ang: number;
  constructor(public s: GameScene, public x: number, public y: number, public o: ZoneOpt) { this.x0 = x; this.ang = o.angle ?? 0; }
  update(dt: number) {
    const o = this.o, s = this.s, D = o.delay ?? 0, L = o.life ?? 0.2; this.t += dt; if (o.follow) { const p = o.follow(); this.x = p.x; this.y = p.y; }
    const g = s.fx.gA, n = s.fx.gB, c = hex(o.col), W = o.w ?? 60, H = o.h ?? 60;
    if (this.t < D) {
      const k = this.t / D, pu = 0.35 + 0.35 * Math.sin(this.t * 26);
      if (o.style === 'fulmine') { n.fillStyle(c, 0.1 + k * 0.16).fillRect(this.x - W / 2, this.y - 700, W, 700); g.lineStyle(2, c, 0.35 + pu).lineBetween(this.x, this.y - 700, this.x, this.y); g.fillStyle(c, 0.6).fillEllipse(this.x, this.y - 2, W * (0.5 + k * 0.8), 9); }
      else if (o.style === 'scoppio' || o.style === 'vortice') { const r = o.r ?? 80; n.fillStyle(c, 0.1 + 0.12 * k).fillCircle(this.x, this.y, r); s.fx.put('urto', this.x, this.y, o.col, r, { a: 0.5 + pu * 0.6 }); s.fx.put('urto', this.x, this.y, '#ffffff', Math.max(6, r * k), { a: 0.6 }); s.fx.put('corona', this.x, this.y, o.col, r * 0.62 * k, { rot: this.t * 3, a: 0.7 }); }
      else if (o.style === 'spuntone') { g.fillStyle(c, 0.5 + pu * 0.5).fillEllipse(this.x, this.y - 3, W * 1.2, 8 + k * 6); n.fillStyle(c, 0.16 * k + 0.06).fillRect(this.x - W / 2, this.y - H, W, H); if (Math.random() < 0.4) s.fx.burst(this.x + rand(-W / 2, W / 2), this.y - 4, { n: 1, col: o.col, ang: -1.57, spread: 0.4, sp: [80, 240], s0: 0.3 }); }
      else if (o.style === 'raggio') { const len = o.len ?? 900, q = this.quad(len, 1.5 + k * 2); n.fillStyle(c, 0.13 + 0.12 * k).fillPoints(this.quad(len, H / 2), true); g.fillStyle(c, 0.5 + pu * 0.5).fillPoints(q, true); }
      return;
    }
    if (!this.fired) { this.fired = true; o.onFire?.(); if (!o.quiet) this.fireFx(); }
    const u = (this.t - D) / L; if (u >= 1) { this.alive = false; return; } if (o.vx) this.x += o.vx * dt; if (o.spin) this.ang += o.spin * dt;
    const a = 1 - u;
    switch (o.style) {
      case 'onda': { const h = H * (0.8 + Math.sin(this.t * 30) * 0.12), d = sign(o.vx ?? 1); if (!s.phys.solidAt(this.x, this.y + 8) || s.phys.solidAt(this.x + d * 14, this.y - 20)) { this.alive = false; return; } const al = Math.min(1, a * 3), N = s.fx.gN; for (const [cc, k] of [[0x1a0c2c, 1.13], [c, 1], [0xffffff, 0.46]] as const) { N.fillStyle(cc, (cc === 0x1a0c2c ? 0.7 : 1) * al); N.fillPoints([{ x: this.x - d * W * 0.9 * k, y: this.y }, { x: this.x - d * W * 0.2, y: this.y - h * 0.45 * k }, { x: this.x + d * W * 0.34 * k, y: this.y - h * k }, { x: this.x + d * W * 0.2, y: this.y - h * 0.4 * k }, { x: this.x + d * W * 0.5 * k, y: this.y }] as Phaser.Math.Vector2[], true); } if (Math.random() < 0.5) s.fx.burst(this.x, this.y - 6, { n: 1, tex: 'shard', col: [s.wd.ground, o.col], add: false, ang: -1.57, spread: 1.4, sp: [120, 320], g: 900, s0: 0.3, s1: 0.1, vr: 8, life: [0.3, 0.6] }); break; }
      case 'raggio': { const down = Math.sin(this.ang), fy = down > 0.4 && s.boss ? s.boss.floorY : 0, len = Math.min(o.len ?? 900, fy > this.y ? (fy - this.y) / down : 9999), pulse = 1 + Math.sin(this.t * 60) * 0.09, e = Math.min(1, u * 9) * Math.min(1, a * 6); const N = s.fx.gN, hh = (H / 2) * pulse * e; g.fillStyle(c, 0.24).fillPoints(this.quad(len, hh * 1.7), true); N.fillStyle(0x1a0c2c, 0.55).fillPoints(this.quad(len, hh * 1.16), true); N.fillStyle(c, 1).fillPoints(this.quad(len, hh), true); N.fillStyle(0xffffff, 0.45).fillPoints(this.quad(len, hh * 0.62), true); N.fillStyle(0xffffff, 1).fillPoints(this.quad(len, hh * 0.3), true); const ca = Math.cos(this.ang), sa = Math.sin(this.ang), n = Math.min(40, Math.ceil(len / 24)); for (const f of [0, Math.PI]) { g.lineStyle(3, f ? 0xffffff : c, 0.75 * e); g.beginPath(); for (let i = 0; i <= n; i++) { const L = (i / n) * len, w = Math.sin(L * 0.03 - this.t * 34 + f) * hh * 1.12 * Math.min(1, i / 3); const X = this.x + ca * L - sa * w, Y = this.y + sa * L + ca * w; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.strokePath(); } if (fy > this.y && len < (o.len ?? 900)) { const X = this.x + ca * len; s.fx.put('corona', X, fy, o.col, H * (1.7 + 0.15 * Math.sin(this.t * 50)) * e, { sy: 0.42, rot: 0 }); s.fx.put('lampo', X, fy - 3, '#ffffff', H * 1.5 * e, { sy: 0.7, add: false }); if (Math.random() < 0.7) s.fx.burst(X, fy - 4, { n: 2, tex: 'streak', col: [o.col, '#fff'], ang: -1.57, spread: 2.4, sp: [160, 460], s0: 0.5, stretch: true, g: 700, life: [0.2, 0.4] }); } N.fillStyle(c, 1).fillCircle(this.x, this.y, H * 0.56 * e); N.fillStyle(0xffffff, 1).fillCircle(this.x, this.y, H * 0.34 * e); const r = Math.random() * len; if (Math.random() < 0.7) s.fx.burst(this.x + Math.cos(this.ang) * r, this.y + Math.sin(this.ang) * r, { n: 1, col: [o.col, '#fff'], sp: [40, 160], s0: 0.35 }); break; }
      case 'spuntone': { const e = Math.min(1, u * 7) * Math.min(1, a * 4), h = H * e; g.fillStyle(c, 0.35).fillPoints(this.spike(W * 0.8, h * 1.08), true); s.fx.gN.fillStyle(c, 1).fillPoints(this.spike(W * 0.5, h), true); s.fx.gN.lineStyle(2.6, 0x160d22, 1).strokePoints(this.spike(W * 0.5, h), true); g.fillStyle(0xffffff, 0.6).fillPoints(this.spike(W * 0.18, h * 0.86), true); break; }
      case 'vortice': { const r = o.r ?? 120; const e = Math.min(1, a * 3) * Math.min(1, u * 8); s.fx.gB.fillStyle(0x0a0414, 0.35 * e).fillCircle(this.x, this.y, r); s.fx.put('spirale', this.x, this.y, o.col, r * 1.05 * e, { rot: this.t * 5.5, a: 0.95 }); s.fx.put('spirale', this.x, this.y, '#ffffff', r * 0.72 * e, { rot: this.t * 8, a: 0.4 }); s.fx.put('corona', this.x, this.y, o.col, r * 0.42 * e, { rot: -this.t * 4 }); s.fx.gN.fillStyle(0x0a0414, 1).fillCircle(this.x, this.y, r * 0.2 * e); break; }
      case 'scoppio': case 'lama': case 'sventola': case 'fulmine': break;
    }
    // collisioni
    if (o.tick) { this.tickT -= dt; if (this.tickT <= 0) { this.tickT = o.tick; this.hit.clear(); } }
    if (!o.dmg) return;
    if (o.hero) { for (const t of s.targets()) if (!t.dead && !this.hit.has(t) && this.over(t.x - t.w / 2, t.y - t.h, t.w, t.h)) { this.hit.add(t); const dir = o.vx ? sign(o.vx) : sign(t.x - this.x0); const d = t.hurt(o.dmg, { dir, kb: o.kb ?? 200, up: o.lift, src: 'potere', pierce: true }); if (d > 0) { s.fx.hit(t.x, t.y - t.h * 0.5, dir, o.col); sfx('hit'); } } }
    else { const h = s.hero, b = h.box(); if (!this.hit.has(h) && this.over(b.x, b.y, b.w, b.h)) { if (h.shieldT > 0 && o.style !== 'raggio') { this.hit.add(h); sfx('clang'); return; } if (h.hurt(o.dmg, sign(h.x - this.x) || 1)) this.hit.add(h); } }
  }
  private spike(w: number, h: number) { return [{ x: this.x - w, y: this.y }, { x: this.x - w * 0.5, y: this.y - h * 0.42 }, { x: this.x - w * 0.34, y: this.y - h * 0.34 }, { x: this.x, y: this.y - h }, { x: this.x + w * 0.4, y: this.y - h * 0.5 }, { x: this.x + w * 0.62, y: this.y - h * 0.56 }, { x: this.x + w, y: this.y }] as Phaser.Math.Vector2[]; }
  private quad(len: number, h: number) { const c = Math.cos(this.ang), q = Math.sin(this.ang), X = this.x, Y = this.y; return [{ x: X - q * h, y: Y + c * h }, { x: X + q * h, y: Y - c * h }, { x: X + c * len + q * h, y: Y + q * len - c * h }, { x: X + c * len - q * h, y: Y + q * len + c * h }] as Phaser.Math.Vector2[]; }
  private over(x: number, y: number, w: number, h: number) {
    const o = this.o, W = o.w ?? 60, H = o.h ?? 60;
    if (o.style === 'fulmine') return x + w > this.x - W / 2 && x < this.x + W / 2 && y < this.y && y + h > this.y - 720;
    if (o.r !== undefined) { const cx = clamp(this.x, x, x + w), cy = clamp(this.y, y, y + h); return Math.hypot(cx - this.x, cy - this.y) < o.r; }
    if (o.style === 'raggio') { const cx = x + w / 2 - this.x, cy = y + h / 2 - this.y, c = Math.cos(this.ang), q = Math.sin(this.ang), al = cx * c + cy * q, pe = Math.abs(-cx * q + cy * c), hw = (w * Math.abs(q) + h * Math.abs(c)) / 2; return al > -w / 2 && al < (o.len ?? 900) && pe < H / 2 + hw * 0.82; }
    if (o.style === 'sventola' || o.style === 'lama') return x + w > this.x - W / 2 && x < this.x + W / 2 && y + h > this.y - H / 2 && y < this.y + H / 2;
    return x + w > this.x - W / 2 && x < this.x + W / 2 && y + h > this.y - H && y < this.y;
  }
  private fireFx() {
    const o = this.o, s = this.s;
    if (o.style === 'fulmine') { s.fx.bolt(this.x + rand(-60, 60), this.y - 660, this.x, this.y, o.col, 9, 0.28, 34); s.fx.burst(this.x, this.y - 6, { n: 14, tex: 'streak', col: [o.col, '#fff'], ang: -1.57, spread: 2.6, sp: [160, 560], s0: 0.6, stretch: true, g: 700 }); s.fx.spr('scoppio', this.x, this.y - 8, o.col, { t: 0.2, r: 26, r1: 66, sy: 0.7, add: false, hold: 0.3 }); s.fx.spr('scoppio', this.x, this.y - 8, '#ffffff', { t: 0.13, r: 16, r1: 38, sy: 0.7, add: false, hold: 0.4 }); s.fx.spr('urto', this.x, this.y - 3, o.col, { t: 0.32, r: 20, r1: 96, sy: 0.26, hold: 0.15 }); s.fx.crack(this.x, this.y + 1, 58, o.col); s.fx.shake(6); sfx('thunder'); }
    else if (o.style === 'scoppio') { s.fx.explode(this.x, this.y, o.r ?? 80, o.col); sfx('boom'); }
    else if (o.style === 'spuntone') { s.fx.dust(this.x, this.y, 5); s.fx.shake(4); sfx('slam'); }
    else if (o.style === 'raggio') sfx('beam'); else if (o.style === 'onda') { s.fx.dust(this.x, this.y, 5, sign(o.vx ?? 1)); }
  }
}

import { trib } from '../core/realm';
export type PickKind = 'spark' | 'heart' | 'frag';
export class Pickup {
  im: Phaser.GameObjects.Image; alive = true; t = Math.random() * 6; vx = 0; vy = 0; loose = false; val: number;
  constructor(public s: GameScene, public kind: PickKind, public x: number, public y: number, loose = false, val = 1, public idx = 0) { this.val = val; this.im = s.add.image(x, y, 'o-' + kind).setScale(kind === 'spark' ? 0.4 : 0.5).setDepth(30); this.loose = loose; if (loose) { this.vx = rand(-190, 190); this.vy = rand(-430, -200); this.t = 0; } }
  update(dt: number) {
    this.t += dt; const h = this.s.hero, dx = h.x - this.x, dy = h.y - 44 - this.y, d = Math.hypot(dx, dy), R = this.kind === 'frag' ? 52 : trib(10) ? 300 : 120;
    if (h.alive && d < R && (!this.loose || this.t > 0.28)) { const v = 760; this.x += (dx / d) * v * dt; this.y += (dy / d) * v * dt; }
    else if (this.loose) { this.vy += 1100 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.s.phys.solidAt(this.x, this.y + 12) && this.vy > 0) { this.y = Math.floor((this.y + 12) / TILE) * TILE - 12; this.vy *= -0.4; this.vx *= 0.6; } if (this.s.phys.solidAt(this.x + sign(this.vx) * 8, this.y)) this.vx *= -0.6; if (this.t > 14) return this.end(); }
    this.im.setPosition(this.x, this.y + Math.sin(this.t * 3) * 4).setRotation(this.kind === 'spark' ? Math.sin(this.t * 2) * 0.4 : Math.sin(this.t * 1.5) * 0.12);
    if (this.kind === 'frag' && Math.random() < 0.12) this.s.fx.burst(this.x, this.y, { n: 1, tex: 'star', col: this.s.wd.sun, sp: [10, 60], s0: 0.35, r: 24 });
    if (h.alive && d < 34) { this.s.collect(this); this.end(); }
  }
  end() { this.alive = false; this.im.destroy(); }
}
