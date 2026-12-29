import { WORLDS } from '../data/worlds';
import { clamp, lerp, pick, rand, sign, smooth } from '../core/math';
import { bus } from '../core/bus';
import { sfx } from '../core/audio';
import { Boss } from './boss';
import { Shot, Zone, type HitOpt, type Target, type ZoneOpt } from './entities';
import type { GameScene } from './scene';

const PAUSE = 1.15; // tempo per vederlo arrivare, capire e reagire
/**
 * Un custode che entra nel duello di un altro: arriva, si dichiara, colpisce una volta sola e se ne va.
 * Chi lo colpisce prima che attacchi lo respinge, e la guardia del custode in campo ne risente.
 */
export class Ally implements Target {
  p: Boss; x: number; y: number; w: number; h: number; dead = false; t = 0; st: 'arriva' | 'mira' | 'colpo' | 'via' = 'arriva'; gone = false; col: string; x0: number; f: number; hit = 0; air: boolean; dmg: number;
  constructor(public s: GameScene, public id: number, public prelude = false) {
    const h = s.hero, l = s.bounds.l + 90, r = s.bounds.r - 90, side = h.x > (l + r) / 2 ? -1 : 1; this.x = clamp(prelude ? h.x + 330 : h.x + side * 300, l, r); this.x0 = this.x; this.f = sign(h.x - this.x); const fl = s.floorAt(this.x, prelude ? h.y - 20 : 11 * 48); this.y = fl;
    this.p = new Boss(s, id, this.x, fl); this.p.contact = false; this.p.ghost = true; this.p.rig.root.setDepth(32); this.w = Math.min(130, this.p.w * 1.25); this.h = this.p.h; this.col = WORLDS[id].accent; this.air = this.p.flies; this.dmg = Math.round((prelude ? this.p.dmg : (s.boss?.dmg ?? this.p.dmg)) * 0.85); this.p.b.y = fl - 620; sfx('corno'); bus.emit('ally', { id, prelude });
  }
  hurt(d: number, o: HitOpt): number {
    if (this.dead || this.st === 'via' || this.st === 'colpo' || (this.st === 'arriva' && this.t < 0.3)) return 0; this.hit += d; this.p.rig.flash = 0.06; if (this.hit < 16 && !o.big) return d;
    const s = this.s; this.go('via'); this.dead = true; s.hero.stats.repel++; sfx('respinto'); s.fx.text(this.x, this.y - this.h - 26, 'respinto!', '#ffe04a', 1.35); s.fx.ring(this.x, this.y - this.h / 2, 170, this.col, 0.4, 16); s.hitstop = 0.1; s.fx.shake(9); s.hero.gainCrown(0.12); s.boss?.crackAdd(22); s.dropHeart(this.x, this.y - 60); bus.emit('allyOut', this.id); return d;
  }
  private go(st: Ally['st']) { this.st = st; this.t = 0; }
  update(dt: number) {
    const p = this.p, s = this.s; this.t += dt; const lift = this.air ? 70 : 0;
    if (this.st === 'arriva') { const k = Math.min(1, this.t / 0.36); p.b.y = lerp(this.y - 620, this.y - lift, k * k); p.pose = this.air ? 'fly' : 'jump'; p.after(); if (k >= 1) { this.go('mira'); s.fx.shake(8); s.fx.dust(this.x, this.y, 12); s.fx.ring(this.x, this.y - 8, 120, this.col, 0.35, 12); sfx('slam'); } }
    else if (this.st === 'mira') { p.pose = 'raise'; this.f = sign(s.hero.x - this.x); const k = this.t / PAUSE, g = s.fx.gA, cy = this.y - lift - this.h * 0.55; g.lineStyle(4, parseInt(this.col.slice(1), 16), 0.9).beginPath(); g.arc(this.x, cy, this.h * 0.72, -1.57, -1.57 + 6.283 * (1 - k)).strokePath(); if (this.t > PAUSE) { this.go('colpo'); this.fire(); p.pose = 'slam'; } }
    else if (this.st === 'colpo') { if (this.t > 0.75) { this.dead = true; this.go('via'); bus.emit('allyOut', this.id); } }
    else { const k = Math.min(1, this.t / 0.45); p.pose = 'jump'; p.b.y = lerp(this.y - lift, this.y - 720, smooth(k) * k); if (k >= 1) { this.gone = true; p.destroy(); return; } }
    p.b.x = this.x; p.f = this.f; p.floorY = this.y; p.t += dt; p.draw(dt, 0);
  }
  private zone(x: number, y: number, o: Partial<ZoneOpt> & { style: ZoneOpt['style'] }) { this.s.addZone(new Zone(this.s, x, y, { col: this.col, dmg: this.dmg, ...o })); }
  /** Dodici firme: una mossa a testa, sempre preannunciata a terra o in aria. */
  private fire() {
    const s = this.s, h = s.hero, l = s.bounds.l + 60, r = s.bounds.r - 60, F = this.y, hx = h.x, a0 = Math.atan2(h.y - 42 - (this.y - 70), hx - this.x), shot = (a: number, v: number, k: string, x = this.x, y = this.y - 70, o = {}) => s.addShot(new Shot(s, x, y, Math.cos(a) * v, Math.sin(a) * v, { kind: k, col: this.col, dmg: this.dmg, r: 13, ...o })), A = this.prelude ? Math.max(l, hx - 420) : l, B = this.prelude ? Math.min(r, hx + 420) : r;
    switch (this.id) {
      case 0: for (const d of [-1, 1]) this.zone(this.x + d * 40, F, { style: 'onda', vx: d * 430, life: 1.7, w: 60, h: 96 }); break;
      case 1: for (let i = 0; i < 4; i++) s.later(i * 0.26, () => this.zone(h.x, s.floorAt(h.x, h.y), { style: 'fulmine', delay: 0.55, life: 0.14, w: 70 })); break;
      case 2: for (let i = 1; i <= 6; i++) this.zone(this.x + this.f * i * 92, F, { style: 'spuntone', w: 58, h: 130, delay: 0.3 + i * 0.11, life: 0.35 }); break;
      case 3: this.zone(this.x + this.f * 40, F - 56, { style: 'raggio', angle: this.f > 0 ? 0 : Math.PI, h: 44, len: 900, delay: 0.6, life: 0.55 }); break;
      case 4: for (let i = 0; i < 5; i++) shot(a0 + (i - 2) * 0.24, 330, 'plane'); break;
      case 5: for (const o of [-1, 1]) this.zone(hx - o * 420, F - 440, { style: 'raggio', angle: Math.atan2(420, o * 420), h: 26, len: 640, delay: 0.7, life: 0.3, col: '#ff5fae' }); break;
      case 6: for (let i = 0; i < 6; i++) this.zone(lerp(A, B, (i + 0.5) / 6) + rand(-24, 24), F - 14, { style: 'scoppio', r: 58, delay: 0.55 + i * 0.13, life: 0.12 }); break;
      case 7: this.zone(A - 60, F - 38, { style: 'raggio', angle: 0, h: 46, len: 1400, delay: 0.6, life: 0.16 }); s.later(0.62, () => this.zone(B + 60, F - 128, { style: 'raggio', angle: Math.PI, h: 46, len: 1400, delay: 0.6, life: 0.16 })); break;
      case 8: for (let i = 0; i < 3; i++) shot(this.f > 0 ? -0.9 : Math.PI + 0.9, 260 + i * 130, 'bomb', this.x, this.y - 100, { g: 900, bounce: 2, boom: 92, r: 15, spin: 7, life: 1.5 }); break;
      case 9: s.heroSlow = 1.5; sfx('ora'); for (let i = 0; i < 3; i++) s.later(i * 0.42, () => this.zone(h.x, F, { style: 'spuntone', w: 52, h: 150, delay: 0.7, life: 0.3 })); break;
      case 10: this.zone(hx, F - 24, { style: 'scoppio', r: 112, delay: 0.75, life: 0.14 }); s.later(0.78, () => { for (const d of [-1, 1]) this.zone(hx, F, { style: 'onda', vx: d * 360, life: 1, w: 46, h: 54 }); }); break;
      default: for (let i = 0; i < 7; i++) if (i !== 3 + ((hx * 7) % 2 | 0)) shot(1.57, 60, 'spear', lerp(A, B, (i + 0.5) / 7), F - 600, { g: 620, boom: 56, wall: true });
    }
    s.fx.flash(this.col, 0.22); s.fx.shake(6);
  }
  destroy() { if (!this.gone) { this.gone = true; this.p.destroy(); } }
}
/** Chi può accorrere: chi non è ancora caduto. Contro l'ultimo custode rispondono le ombre dei caduti. */
export const allyPool = (world: number) => (world === 11 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : world < 3 ? [] : Array.from({ length: 11 - world }, (_, i) => world + 1 + i));
export const twoAllies = (world: number) => { const p = allyPool(world); if (!p.length) return []; const a = pick(p), q = p.filter((k) => k !== a); return q.length ? [a, pick(q)] : [a, a]; };
