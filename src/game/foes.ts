import { foeDef, type FoeKind } from '../art/enemies';
import { Rig } from '../art/rig';
import { approach, clamp, damp, rand, sign } from '../core/math';
import { sfx } from '../core/audio';
import { save } from '../core/save';
import { makeBody, TILE } from '../sim/physics';
import { locomotion } from './anim';
import { Pickup, Shot, Zone, type HitOpt, type Target } from './entities';
import type { GameScene } from './scene';

export const FOE_OF: Record<string, FoeKind> = { 1: 'fante', 2: 'tiratore', 3: 'volante', 4: 'scudiero', 5: 'torretta', 6: 'saltatore', 7: 'bomba' };
const ST: Record<FoeKind, { hp: number; w: number; h: number; sp: number; dmg: number; val: number }> = {
  fante: { hp: 34, w: 34, h: 64, sp: 92, dmg: 11, val: 3 }, tiratore: { hp: 28, w: 34, h: 64, sp: 70, dmg: 9, val: 4 }, volante: { hp: 24, w: 38, h: 40, sp: 130, dmg: 10, val: 3 }, scudiero: { hp: 74, w: 50, h: 86, sp: 58, dmg: 15, val: 7 },
  torretta: { hp: 50, w: 46, h: 62, sp: 0, dmg: 9, val: 5 }, saltatore: { hp: 44, w: 44, h: 50, sp: 0, dmg: 12, val: 4 }, bomba: { hp: 14, w: 38, h: 50, sp: 175, dmg: 18, val: 3 },
};
export class Foe implements Target {
  b; hp: number; maxHp: number; dead = false; rig: Rig; f = -1; st = 'cerca'; t = 0; tt = 0; ph = Math.random() * 6; stunT = 0; alert = false; dmg: number; home: { x: number; y: number }; fly: boolean; sp: number; spawnT = 0.35; shot = 0; barT = 0; val: number; age = Math.random() * 5; lastHit = 0;
  constructor(public s: GameScene, public kind: FoeKind, x: number, y: number, public ambush = false) {
    const c = ST[kind], lv = s.world + (s.kind === 1 ? 0.5 : 0); this.fly = kind === 'volante'; this.b = makeBody(x, y, c.w, c.h); this.maxHp = this.hp = Math.round(c.hp * (1 + lv * 0.17)); this.dmg = Math.round(c.dmg * (1 + lv * 0.055)); this.sp = c.sp * (1 + lv * 0.02); this.val = c.val; this.home = { x, y: this.fly ? y - 40 : y };
    this.rig = new Rig(s, foeDef(kind, s.wd.id, s.wd.foe)); this.rig.root.setDepth(34); if (this.fly) this.b.y = this.home.y; this.rig.scale = 0.01; this.t = rand(0, 0.8);
  }
  get x() { return this.b.x; } get y() { return this.b.y; } get w() { return this.b.w; } get h() { return this.b.h; }
  private go(st: string) { this.st = st; this.tt = 0; this.shot = 0; }
  hurt(dmg: number, o: HitOpt): number {
    if (this.dead) return 0; const front = o.dir ? sign(o.dir) === -this.f : false; this.alert = true; this.barT = 2.5;
    if (this.kind === 'scudiero' && front && !o.pierce && this.stunT <= 0 && this.st !== 'colpo') { this.b.vx = (o.dir ?? 0) * 60; sfx('clang'); this.s.fx.burst(this.x + this.f * 34, this.y - 45, { n: 8, tex: 'streak', col: '#fff', sp: [120, 380], s0: 0.45, stretch: true, life: [0.1, 0.25] }); if (o.big) { this.stunT = 0.9; this.s.fx.text(this.x, this.y - 104, 'guardia rotta', '#ffe04a', 0.8); } return 0; }
    this.hp -= dmg; this.rig.flash = 0.07; this.s.fx.text(this.x, this.y - this.h - 14, String(Math.round(dmg)), o.big ? '#ffd98a' : '#ffffff', o.big ? 1.3 : 0.95); this.s.hero.dealt(dmg); const heavy = this.kind === 'torretta' ? 0 : this.kind === 'scudiero' ? 0.45 : 1; this.b.vx = (o.dir ?? 0) * (o.kb ?? 120) * heavy; if (o.up && heavy) { this.b.vy = o.up * heavy; this.b.grounded = false; } this.stunT = Math.max(this.stunT, o.stun ?? (this.kind === 'scudiero' ? 0.12 : 0.26)); if (this.kind !== 'bomba' && this.st !== 'cerca') this.go('cerca'); this.t = 0; if (this.kind === 'bomba' && this.st !== 'miccia') this.go('miccia');
    if (this.hp <= 0) this.die(o.dir ?? 1); return dmg;
  }
  pull(x: number, y: number, k: number) { if (this.kind === 'torretta') return; this.b.vx = 0; this.b.x += (x - this.x) * k; this.b.y = Math.min(this.b.y + (y - this.y) * k, this.s.floorAt(this.x, this.y)); this.b.vy = 0; this.stunT = Math.max(this.stunT, 0.35); }
  die(dir: number) {
    if (this.dead) return; this.dead = true; const s = this.s, p = s.wd.foe; s.fx.explode(this.x, this.y - this.h / 2, 58, p.g); s.fx.burst(this.x, this.y - this.h / 2, { n: 13, tex: 'shard', col: [p.a, p.b], add: false, ang: dir > 0 ? -0.6 : Math.PI + 0.6, spread: 2.2, sp: [180, 520], g: 1100, s0: 0.42, s1: 0.2, vr: 12, life: [0.5, 1], drag: 1 }); sfx('kill'); this.rig.destroy(); s.kills++; save.tot.kills++;
    for (let i = 0; i < this.val; i++) s.picks.push(new Pickup(s, 'spark', this.x, this.y - this.h / 2, true)); if (Math.random() < 0.07 + (s.hero.hp < s.hero.maxHp * 0.35 ? 0.12 : 0)) s.picks.push(new Pickup(s, 'heart', this.x, this.y - this.h / 2, true)); s.hero.gainCrown(0.02);
    if (this.kind === 'bomba') s.area(this.x, this.y - 24, 95, 26, true); s.onKill(this);
  }
  update(dt: number) {
    const s = this.s, h = s.hero, b = this.b, dx = h.x - this.x, ad = Math.abs(dx), dy = h.y - this.y; this.age += dt; this.t += dt; this.tt += dt; this.barT -= dt; if (this.spawnT > 0) { this.spawnT -= dt; this.rig.scale = clamp(1 - this.spawnT / 0.35, 0.01, 1); } else this.rig.scale = 1;
    if (!this.alert && ad < 560 && Math.abs(dy) < 330) this.alert = true; if (this.stunT > 0) this.stunT -= dt; const shut = !!s.ambush && !this.ambush && (this.x < s.ambush.l || this.x > s.ambush.r); /* fuori dalle cancellate: aspetta */ if (shut && this.st !== 'cerca') this.go('cerca'); const act = !shut && this.alert && h.alive && this.stunT <= 0 && this.spawnT <= 0; let vx = 0;
    const edge = (d: number) => !s.phys.solidAt(b.x + d * (b.w / 2 + 10), b.y + 10) && s.phys.at(Math.floor((b.x + d * (b.w / 2 + 10)) / TILE), Math.floor((b.y + 10) / TILE)) !== 2 || s.phys.at(Math.floor((b.x + d * (b.w / 2 + 12)) / TILE), Math.floor((b.y - 10) / TILE)) === 6;
    if (act) switch (this.kind) {
      case 'fante': if (this.st === 'cerca') { this.f = sign(dx); vx = ad > 56 ? this.f * this.sp : 0; if (ad < 104 && Math.abs(dy) < 60 && this.tt > 0.55) this.go('carica'); } else if (this.st === 'carica') { if (this.tt > 0.42) { this.go('colpo'); b.vx = this.f * 420; sfx('swing'); s.fx.slash(this.x + this.f * 20, this.y - 32, 70, -0.5, 0.5, this.f, s.wd.foe.g, 0.16, 0.25); } } else { if (this.tt < 0.2 && h.touch(this.x + (this.f > 0 ? 0 : -78), this.y - 52, 78, 40)) h.hurt(this.dmg, this.f); if (this.tt > 0.62) this.go('cerca'); } break;
      case 'tiratore': this.f = sign(dx); if (this.st === 'cerca') { vx = ad < 170 ? -this.f * this.sp * 1.2 : ad > 430 ? this.f * this.sp : 0; if (this.tt > 1.5 && ad < 560) { this.go('mira'); sfx('tele'); } } else if (this.st === 'mira') { const p = this.muzzle(); s.fx.gA.lineStyle(1.6, 0xffffff, 0.35 * (this.tt / 0.6)).lineBetween(p.x, p.y, h.x, h.y - 42); if (this.tt > 0.6) { const a = Math.atan2(h.y - 42 - p.y, h.x - p.x); s.addShot(new Shot(s, p.x, p.y, Math.cos(a) * 330, Math.sin(a) * 330, { col: s.wd.foe.g, dmg: this.dmg, r: 10 })); sfx('shoot'); b.vx = -this.f * 90; if (++this.shot >= (s.world > 4 ? 2 : 1)) this.go('cerca'); else this.tt = 0.36; } } break;
      case 'scudiero': if (this.st === 'cerca') { if (this.tt > 0.35) this.f = sign(dx); vx = ad > 74 ? this.f * this.sp : 0; if (ad < 118 && Math.abs(dy) < 70 && this.tt > 1) { this.go('carica'); sfx('tele'); } } else if (this.st === 'carica') { if (this.tt > 0.5) { this.go('colpo'); b.vx = this.f * 520; sfx('swing3'); } } else { if (this.tt < 0.32) { if (h.touch(this.x + (this.f > 0 ? 10 : -64), this.y - 80, 54, 72)) h.hurt(this.dmg, this.f); } if (this.tt > 1.15) this.go('cerca'); } break;
      case 'torretta': this.f = sign(dx); if (this.tt > 2.1 && ad < 620) { const p = this.muzzle(); if (this.tt > 2.5) { const a = Math.atan2(h.y - 42 - p.y, h.x - p.x); s.addShot(new Shot(s, p.x, p.y, Math.cos(a) * 300, Math.sin(a) * 300, { col: s.wd.foe.g, dmg: this.dmg, r: 10 })); sfx('shoot'); s.fx.hit(p.x, p.y, this.f, s.wd.foe.g); if (++this.shot >= 3) { this.tt = 0; this.shot = 0; } else this.tt = 2.3; } else if (Math.random() < 0.5) s.fx.burst(p.x, p.y, { n: 1, tex: 'glow', col: s.wd.foe.g, sp: [0, 0], s0: 0.8, life: [0.1, 0.15] }); } break;
      case 'saltatore': if (b.grounded) { this.f = sign(dx); if (this.st === 'aria') { this.go('cerca'); s.fx.dust(this.x, this.y, 8); sfx('land'); s.addZone(new Zone(s, this.x, this.y - 10, { style: 'sventola', col: s.wd.foe.g, w: 110, h: 40, life: 0.1, dmg: this.dmg, quiet: true })); s.fx.ring(this.x, this.y - 4, 62, s.wd.foe.g, 0.25, 7); } if (this.tt > 0.95 && ad < 480) { b.vy = -760; b.vx = clamp(dx * 1.45, -400, 400); b.grounded = false; this.go('aria'); sfx('jump'); } } else if (h.touch(this.x - 20, this.y - 46, 40, 44)) h.hurt(this.dmg, sign(dx)); break;
      case 'bomba': if (this.st === 'cerca') { this.f = sign(dx); vx = this.f * this.sp; if (ad < 78 && Math.abs(dy) < 90) { this.go('miccia'); sfx('tele'); } } else { this.rig.root.setAlpha(1); if (((this.tt * 14) | 0) % 2) this.rig.flash = 0.03; if (this.tt > 0.75) { this.dead = true; this.rig.destroy(); s.fx.explode(this.x, this.y - 24, 105, s.wd.foe.g); sfx('boom'); s.area(this.x, this.y - 24, 105, this.dmg, false); s.area(this.x, this.y - 24, 105, 30, true); s.kills++; s.onKill(this); return; } } break;
      case 'volante': if (this.st === 'cerca') { this.f = sign(dx); const tx = h.x - this.f * 170, ty = h.y - 165 + Math.sin(this.age * 2) * 22; b.vx = damp(b.vx, clamp((tx - this.x) * 1.6, -this.sp, this.sp), 3, dt); b.vy = damp(b.vy, clamp((ty - this.y) * 1.6, -this.sp, this.sp), 3, dt); if (this.tt > 1.9 && ad < 330) { this.go('mira'); sfx('tele'); } } else if (this.st === 'mira') { b.vx = damp(b.vx, -this.f * 60, 6, dt); b.vy = damp(b.vy, -60, 6, dt); if (this.tt > 0.42) { this.go('colpo'); const a = Math.atan2(h.y - 40 - this.y, dx); b.vx = Math.cos(a) * 520; b.vy = Math.sin(a) * 520; sfx('swing'); } } else { if (h.touch(this.x - 18, this.y - 38, 36, 36)) h.hurt(this.dmg, sign(b.vx)); if (this.tt > 0.62 || s.phys.solidAt(this.x, this.y + 6)) this.go('cerca'); } break;
    }
    if (this.fly) { if (!act && this.stunT <= 0) { b.vx = damp(b.vx, 0, 3, dt); b.vy = damp(b.vy, (this.home.y - this.y) * 0.8 + Math.sin(this.age * 2) * 18, 3, dt); } else if (this.stunT > 0) { b.vx *= Math.exp(-4 * dt); b.vy *= Math.exp(-4 * dt); } b.x += b.vx * dt; b.y += b.vy * dt; const fl = s.phys.solidAt(b.x, b.y); if (fl) { b.y -= 260 * dt; b.vy = -80; } }
    else { b.vy = Math.min(b.vy + 2100 * s.phys.gravity * dt, 900); if (b.grounded) { if (vx && edge(sign(vx))) vx = 0; const slide = this.st === 'colpo' || this.st === 'carica' || this.stunT > 0; b.vx = approach(b.vx, slide ? 0 : vx, (slide ? 1500 : 1300) * dt); if (Math.abs(b.vx) > 200 && edge(sign(b.vx))) b.vx *= 0.5; } s.phys.move(b, dt); if (b.y > 14 * TILE + 120 || s.phys.spikeHit(b)) { this.die(1); return; } }
    if (this.ambush) b.x = clamp(b.x, s.bounds.l + 30, s.bounds.r - 30);
    if (h.alive && this.kind !== 'bomba' && this.stunT <= 0 && this.spawnT <= 0 && h.touch(this.x - b.w * 0.32, this.y - b.h * 0.8, b.w * 0.64, b.h * 0.7)) h.hurt(Math.round(this.dmg * 0.65), sign(dx));
    this.draw(dt);
  }
  private muzzle() { return this.kind === 'torretta' ? this.rig.at('gun', 42, 0) : this.rig.at('weapon', 34, 0); }
  private draw(dt: number) {
    const r = this.rig, t = this.age, v = Math.abs(this.b.vx), h = this.s.hero; this.ph += dt * clamp(v / 90, 0.3, 2) * 9;
    if (this.kind === 'volante') { r.k = 26; const fl = Math.sin(t * (this.st === 'colpo' ? 40 : 19)); r.set('body', this.st === 'mira' ? -0.4 : clamp((this.b.vx * this.f) / 900, -0.3, 0.6), 0, Math.sin(t * 3) * 3); r.set('w1', fl * 0.75 + 0.1); r.set('w2', fl * 0.7 + 0.3); }
    else if (this.kind === 'torretta') { r.k = 9; const a = Math.atan2(h.y - 42 - (this.y - 40), Math.abs(h.x - this.x)); r.set('gun', clamp(a, -1.1, 0.5), this.shot && this.tt < 2.4 ? -6 : 0); }
    else if (this.kind === 'saltatore') { r.k = 20; const c = this.b.grounded ? clamp((this.tt - 0.5) * 2, 0, 1) : 0; r.set('body', this.b.grounded ? 0 : clamp(-this.b.vy * 0.0005, -0.3, 0.3), 0, c * 11 + Math.sin(t * 3) * 1.2); const o = this.b.grounded ? 0.3 + c * 0.6 : 0.2; r.set('legF1', -o); r.set('legF2', o * 1.7); r.set('legN1', -o * 0.9); r.set('legN2', o * 1.7); if (!this.b.grounded) { r.set('legF1', 0.6); r.set('legN1', 0.7); } }
    else if (this.kind === 'bomba') { r.k = 26; const q = Math.sin(this.ph); r.set('body', q * 0.09, 0, -Math.abs(q) * 5, this.st === 'miccia' ? 1 + this.tt * 0.35 : 1); r.set('legF1', q * 0.8); r.set('legN1', -q * 0.8); r.set('spark', 0, 0, 0, 0.8 + Math.random() * 0.7); }
    else {
      locomotion(r, this.ph, v > 14 && this.stunT <= 0 ? 0.55 : 0, t); const S = (a: Record<string, number>, k: number) => { r.k = k; for (const n in a) r.set(n, a[n]); };
      if (this.stunT > 0) S({ torso: -0.35, head: -0.4, armN1: 0.9, armF1: -0.9 }, 26);
      else if (this.kind === 'fante') { if (this.st === 'carica') S({ torso: -0.25, armN1: 1.1, armN2: -1.4 }, 14); else if (this.st === 'colpo' && this.tt < 0.3) S({ torso: 0.4, armN1: -1.35, armN2: -0.1, legN1: 0.7, legF1: -0.8 }, 40); else S({ armN1: -0.1, armN2: -1.1 }, 14); const b = r.bones; r.bones.get('weapon')!.r = r.bones.get('weapon')!.tr = -(b.get('torso')!.r + b.get('armN1')!.r + b.get('armN2')!.r) + (this.st === 'cerca' ? -0.35 : 0); }
      else if (this.kind === 'tiratore') { const a = Math.atan2(h.y - 42 - (this.y - 40), Math.abs(h.x - this.x)); S({ armN1: -0.7, armN2: -0.6, armF1: -1.2, armF2: -0.3 }, 14); const b = r.bones, w = b.get('weapon')!; w.r = w.tr = -(b.get('torso')!.r + b.get('armN1')!.r + b.get('armN2')!.r) + (this.alert ? clamp(a, -1.2, 1) : 0.3); }
      else { if (this.st === 'carica') { S({ torso: -0.3 }, 12); r.set('shield', 0.1, -16, 0); } else if (this.st === 'colpo' && this.tt < 0.4) { S({ torso: 0.35 }, 34); r.set('shield', -0.2, 24, -4); } else r.set('shield', this.stunT > 0 ? 0.7 : 0, 0, this.stunT > 0 ? 22 : 0); }
    }
    r.update(dt, this.x, this.y + (this.fly ? 0 : 1), this.f);
    if (this.barT > 0 && this.hp < this.maxHp) { const g = this.s.fx.gN, W = 44, x = this.x - W / 2, y = this.y - this.h - 22; g.fillStyle(0x160d22, 0.9).fillRoundedRect(x - 2, y - 2, W + 4, 8, 3); g.fillStyle(0xff7b3a, 1).fillRect(x, y, W * clamp(this.hp / this.maxHp, 0, 1), 4); }
  }
  destroy() { this.rig.destroy(); }
}
