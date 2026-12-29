import Phaser from 'phaser';
import { WORLDS, type WorldDef } from '../data/worlds';
import { arenaLevel, buildLevel, GROUND, levelFor, ROWS, type LevelData } from '../sim/level';
import { T, TILE, type Plat, type World } from '../sim/physics';
import { clamp, damp, hex, lerp, pick, rand, rng, sign, smooth } from '../core/math';
import { bus } from '../core/bus';
import { input, pollPad } from '../core/input';
import { duck, playMusic, sfx, vibrate } from '../core/audio';
import { persist, save } from '../core/save';
import { paintDecor, paintTiles, TI } from '../art/scenery';
import { ensureShots, paintProps } from '../art/props';
import { dropRig } from '../art/rig';
import { bossDef } from '../art/bosses';
import { POWERS } from '../data/powers';
import type { FoeKind } from '../art/enemies';
import { Backdrop, type View } from './backdrop';
import { Fx } from './fx';
import { Hero } from './hero';
import { Foe, FOE_OF } from './foes';
import { Boss } from './boss';
import { Pickup, Shot, Zone, type HitOpt, type Target } from './entities';

export const VIEW_H = 540;
interface Prop { t: string; x: number; y: number; im?: Phaser.GameObjects.Image; k: number; on: boolean; a: number; tx: number; ty: number; mate?: Prop }
export interface Result { stage: number; time: number; hits: number; kills: number; sparks: number; frags: boolean[]; rank: number; power?: string; first: boolean; bonus: number }
type State = 'intro' | 'play' | 'cut' | 'dead' | 'done';

export class GameScene extends Phaser.Scene {
  stage = 0; world = 0; kind = 0; wd!: WorldDef; lv!: LevelData; phys!: World; hero!: Hero; foes: Foe[] = []; boss: Boss | null = null; shots: Shot[] = []; zones: Zone[] = []; picks: Pickup[] = []; hooks: { x: number; y: number }[] = []; props: Prop[] = [];
  fx!: Fx; bg!: Backdrop; view: View = { x: 0, y: 0, w: 960, h: 540 }; bounds = { l: 0, r: 0 }; state: State = 'intro'; hitstop = 0; slowT = 0; heroSlow = 0; eclipsePulse = 0; tutorial = false; zoomK = 1; focus: { x: number; y: number } | null = null; look = 0;
  time0 = 0; kills = 0; sparksGot = 0; frags: boolean[] = [false, false, false]; check = -1; timers: { t: number; f: () => void }[] = []; cut: Generator<number, void, void> | null = null; cutW = 0; layer!: Phaser.Tilemaps.TilemapLayer; platIm: Phaser.GameObjects.Image[] = []; dark: Phaser.GameObjects.RenderTexture | null = null; lamp!: Phaser.GameObjects.Image; lamps: { x: number; y: number; r: number }[] = [];
  ambush: { l: number; r: number; wave: number; n: number; bars: Phaser.GameObjects.Image[]; k: number } | null = null; tileHp = new Map<string, number>(); tips: { x: number; id: string }[] = []; ready = false; paused = false; slowmo = 1; demo = false; landQ: (() => void) | null = null;
  constructor() { super('game'); }

  create(d: { stage: number; check?: number; frags?: boolean[]; time?: number; demo?: boolean }) {
    this.stage = d.stage; this.world = Math.floor(d.stage / 3); this.kind = d.stage % 3; this.wd = WORLDS[this.world]; this.demo = !!d.demo;
    Object.assign(this, { foes: [], boss: null, shots: [], zones: [], picks: [], hooks: [], props: [], timers: [], platIm: [], lamps: [], tips: [], cut: null, cutW: 0, ambush: null, hitstop: 0, slowT: 0, heroSlow: 0, eclipsePulse: 0, zoomK: 1, focus: null, look: 0, time0: d.time ?? 0, kills: 0, sparksGot: 0, frags: d.frags ? [...d.frags] : [false, false, false], check: d.check ?? -1, dark: null, ready: false, paused: false, slowmo: 1, landQ: null }); this.tileHp.clear(); input.flush();
    const bossStage = this.kind === 2; this.lv = bossStage || this.demo ? arenaLevel(this.world) : buildLevel(levelFor(this.world, this.kind), this.wd); this.phys = this.lv.world; if (this.demo) for (let y = 0; y < ROWS; y++) for (let x = 0; x < this.phys.cols; x++) if (this.phys.at(x, y) === T.OneWay) this.phys.set(x, y, T.Empty); if (bossStage) { this.phys.gravity = this.wd.gravity ? 0.72 : 1; this.phys.ice = !!this.wd.ice; }
    this.bounds = { l: bossStage ? TILE : 0, r: bossStage ? this.lv.width - TILE : this.lv.width }; this.fx = new Fx(this); this.bg = new Backdrop(this, this.wd, this.fx.q); ensureShots(this); paintProps(this, this.wd); this.buildTiles(); if (!this.demo) this.dressing(bossStage); if (bossStage) for (const x of [-900, this.lv.width]) this.add.rectangle(x, -400, 900, 1800, 0x120a1e).setOrigin(0).setDepth(20);
    let sx = bossStage ? 5 * TILE : 3 * TILE, sy = GROUND * TILE; this.spawnAll(); if (this.check >= 0) { const c = this.props.filter((p) => p.t === 'K')[this.check]; if (c) { sx = c.x; sy = c.y; this.props.filter((p) => p.t === 'K').forEach((p, i) => { if (i <= this.check) p.on = true; }); } }
    this.hero = new Hero(this, sx, sy); this.hero.b.grounded = true; this.tutorial = d.stage === 0; if (this.wd.dark && !this.demo) { this.dark = this.add.renderTexture(0, 0, 320, 180).setOrigin(0).setDepth(52); this.lamp = this.make.image({ key: 'fx', frame: 'glow' }, false); }
    this.snapView(); this.events.once('shutdown', () => this.cleanup()); this.ready = true;
    if (this.demo) { this.state = 'cut'; return; }
    if (bossStage) { this.boss = new Boss(this, this.world, this.lv.width - 7 * TILE, GROUND * TILE); this.cut = this.bossIntro(); this.state = 'intro'; playMusic(this.world, 'level'); } else { this.state = 'play'; playMusic(this.world, 'level'); }
    bus.emit('stage', this);
  }
  private cleanup() { this.ready = false; const used = this.boss; this.bg.destroy(); for (const f of this.foes) if (!f.dead) f.destroy(); this.tweens.killAll(); if (used) dropRig(this, bossDef(used.id)); for (const k of Object.keys((this.textures as any).list)) if (k.startsWith('foe') || k.startsWith('o-') || k.startsWith('tiles') || k.startsWith('dec') || k.startsWith('hero-')) this.textures.remove(k); }

  /* ───── costruzione ───── */
  private tileIndex(x: number, y: number): number {
    const w = this.phys, k = w.at(x, y); if (k === T.Empty) return -1; if (k === T.OneWay) { const l = w.at(x - 1, y) === T.OneWay, r = w.at(x + 1, y) === T.OneWay; return l && r ? TI.one : r ? TI.oneL : l ? TI.oneR : TI.oneS; }
    if (k === T.Break) return TI.brk; if (k === T.BeltR) return TI.beltR; if (k === T.BeltL) return TI.beltL; if (k === T.Spike) return TI.spike; const s = (a: number, b: number) => b >= ROWS || (w.solid(a, b) && w.at(a, b) !== T.Break) || w.at(a, b) === T.Spike && false;
    const m = (s(x, y - 1) ? 1 : 0) | (s(x + 1, y) ? 2 : 0) | (s(x, y + 1) ? 4 : 0) | (s(x - 1, y) ? 8 : 0); if (m === 15 && s(x, y - 2)) return 32 + 15; return m + ((x * 7 + y * 3) % 3 === 0 ? 16 : 0);
  }
  private buildTiles() {
    const key = 'tiles' + this.world; if (!this.textures.exists(key)) this.textures.addCanvas(key, paintTiles(this.wd)); const w = this.phys, H = ROWS + 7, data: number[][] = []; for (let y = 0; y < H; y++) { const r: number[] = []; for (let x = 0; x < w.cols; x++) r.push(y < ROWS ? this.tileIndex(x, y) : w.solid(x, ROWS - 1) ? 32 + (15 & ~((w.solid(x + 1, ROWS - 1) ? 0 : 2) | (w.solid(x - 1, ROWS - 1) ? 0 : 8))) : -1); data.push(r); }
    const m = this.make.tilemap({ data, tileWidth: 96, tileHeight: 96 }), ts = m.addTilesetImage(key, key, 96, 96, 2, 4)!; this.layer = m.createLayer(0, ts, 0, 0)!; this.layer.setScale(0.5).setDepth(20);
  }
  retile(x: number, y: number) { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (x + a >= 0 && x + a < this.phys.cols && y + b >= 0 && y + b < ROWS) this.layer.putTileAt(this.tileIndex(x + a, y + b), x + a, y + b); }
  private decor(k: number, x: number, y: number) { const key = 'dec' + k; if (!this.textures.exists(key)) this.textures.addCanvas(key, paintDecor(this.wd, k)); const im = this.add.image(x, y + 2, key).setOrigin(0.5, 146 / 150).setScale(0.5 * rand(0.9, 1.12)).setDepth(12); if (k === 1 && Math.random() < 0.5) im.flipX = true; if (k === 0) this.lamps.push({ x, y: y - 80, r: 210 }); }
  private dressing(arena: boolean) {
    const r = rng(this.stage * 41 + 7), w = this.phys; let last = -9; for (let x = 3; x < w.cols - 3; x++) { if (x - last < 5) continue; for (let y = 3; y <= GROUND; y++) if (w.at(x, y) === T.Solid && w.at(x, y - 1) === T.Empty && w.solid(x - 1, y) && w.solid(x + 1, y) && w.at(x - 1, y - 1) === T.Empty && w.at(x + 1, y - 1) === T.Empty) { if (r() < (arena ? 0.35 : 0.24)) { this.decor(r() < 0.45 ? 0 : r() < 0.7 ? 1 : 2, x * TILE + 24, y * TILE); last = x; } break; } }
  }
  private spawnAll() {
    let fi = 0; const portals: Prop[] = [];
    for (const p of this.phys.plats) this.platIm.push(this.add.image(p.x, p.y, p.kind === 'h' || p.kind === 'v' ? 'o-plat' : p.kind === 'crumble' ? 'o-crum' : 'o-page').setOrigin(p.kind === 'h' || p.kind === 'v' ? 20 / 160 : 4 / 56, p.kind === 'h' || p.kind === 'v' ? 12 / 56 : 4 / 34).setScale(0.5).setDepth(22));
    for (const s of this.lv.spawns) {
      const P = (key?: string, oy = 1, d = 14): Prop => { const q: Prop = { t: s.t, x: s.x, y: s.y, k: 0, on: false, a: 0, tx: s.tx, ty: s.ty }; if (key) q.im = this.add.image(s.x, s.y, 'o-' + key).setOrigin(0.5, oy).setScale(0.5).setDepth(d); this.props.push(q); return q; };
      switch (s.t) {
        case 'o': this.picks.push(new Pickup(this, 'spark', s.x, s.y - 22)); break; case '+': this.picks.push(new Pickup(this, 'heart', s.x, s.y - 22)); break;
        case '*': { const i = fi++; if (!this.frags[i] && !save.stages[this.stage]?.frags[i]) this.picks.push(new Pickup(this, 'frag', s.x, s.y - 26, false, 1, i)); else this.frags[i] = true; break; }
        case 'b': P('crate', 56 / 60, 24); break; case 'K': P('shrine', 140 / 150); break; case 'E': P('gate', 220 / 230, 13); break; case 'S': P('spring', 44 / 50, 23); break; case 'P': P('crush', 178 / 190, 19); break; case 'I': P('icicle', 6 / 100, 24); break; case 'L': P('laser', 6 / 60, 24); break; case 'U': P(); break; case 'A': P(); break;
        case 'G': { const q = P('hook', 0.5, 24); q.y -= 24; q.im!.setY(q.y); this.hooks.push({ x: q.x, y: q.y }); break; } case 'Q': case 'R': { const q = P('portal', 0.5, 15); q.y -= 54; q.im!.setY(q.y); portals.push(q); break; }
        case 'd': this.decor(0, s.x, s.y); break; case 'D': this.decor(2, s.x, s.y); break;
        default: if (FOE_OF[s.t]) this.foes.push(new Foe(this, FOE_OF[s.t], s.x, s.y));
      }
    }
    for (let i = 0; i + 1 < portals.length; i += 2) { portals[i].mate = portals[i + 1]; portals[i + 1].mate = portals[i]; }
    if (this.stage === 0) this.tips = [{ x: 0, id: 'move' }, { x: 17, id: 'jump' }, { x: 24, id: 'attack' }, { x: 45, id: 'double' }, { x: 74, id: 'dodge' }, { x: 132, id: 'charge' }, { x: 165, id: 'plunge' }]; else if (this.kind === 0 && this.world > 0) this.tips = [{ x: 8, id: 'power' + (this.world - 1) }];
    if (this.kind === 1 && this.world === 0) this.tips = [{ x: 6, id: 'crown' }];
  }

  /* ───── servizi per le entità ───── */
  targets(): Target[] { const a: Target[] = this.foes.filter((f) => !f.dead && f.spawnT <= 0.2); if (this.boss && !this.boss.dead) a.push(this.boss); return a; }
  nearest(x: number, y: number, r: number): Target | null { let b: Target | null = null, d = r; for (const t of this.targets()) { const q = Math.hypot(t.x - x, t.y - t.h / 2 - y); if (q < d) { d = q; b = t; } } return b; }
  addShot(s: Shot) { if (this.shots.length < 130) this.shots.push(s); else s.kill(false); } addZone(z: Zone) { this.zones.push(z); } later(t: number, f: () => void) { this.timers.push({ t, f }); } untilLand(_h: Hero, f: () => void) { this.landQ = f; }
  floorAt(x: number, y: number) { const tx = clamp(Math.floor(x / TILE), 0, this.phys.cols - 1); for (let ty = Math.max(0, Math.floor((y - 6) / TILE)); ty < ROWS; ty++) if (this.phys.solid(tx, ty) || this.phys.at(tx, ty) === T.OneWay) return ty * TILE; return GROUND * TILE; }
  boxSolid(x: number, y: number, w: number, h: number) { for (const a of [-w / 2, 0, w / 2]) for (let q = 2; q <= h; q += 24) if (this.phys.solidAt(x + a, y - q)) return true; return false; }
  area(x: number, y: number, r: number, dmg: number, hero: boolean, big = false) { if (hero) { for (const t of this.targets()) { const cx = clamp(x, t.x - t.w / 2, t.x + t.w / 2), cy = clamp(y, t.y - t.h, t.y); if (Math.hypot(cx - x, cy - y) < r) { t.hurt(dmg, { dir: sign(t.x - x), kb: 420, up: -260, src: 'potere', pierce: true, big }); this.fx.hit(cx, cy, sign(t.x - x)); } } } else { const h = this.hero, b = h.box(); if (Math.hypot(clamp(x, b.x, b.x + b.w) - x, clamp(y, b.y, b.y + b.h) - y) < r && h.shieldT <= 0) h.hurt(dmg, sign(h.x - x)); } }
  hitRect(x: number, y: number, w: number, h: number, dmg: number, o: HitOpt, col: string) { for (const t of this.targets()) if (Math.abs(t.x - x) < (w + t.w) / 2 && t.y > y - h / 2 && t.y - t.h < y + h / 2) { t.hurt(dmg, o); this.fx.hit(t.x, t.y - t.h / 2, o.dir ?? 1, col, true); sfx('crit'); } }
  sunStrike(x: number, y: number) { const c = pick(POWERS).color; this.addZone(new Zone(this, x + rand(-40, 40), this.floorAt(x, y), { style: 'fulmine', col: c, delay: 0.08, life: 0.1, dmg: 12 * this.hero.power, hero: true, w: 70 })); }
  spawnFoe(k: FoeKind, x: number, y: number, amb = false) { const f = new Foe(this, k, x, y, amb); f.alert = true; f.home.y = y; this.foes.push(f); this.fx.ring(x, y - f.h / 2, 60, this.wd.foe.g, 0.3, 8); return f; }
  /** Rompe casse e rocce nell'area: le rocce cedono ai colpi pesanti o a tre fendenti. */
  smash(x: number, y: number, w: number, h: number, heavy: boolean) {
    for (const p of this.props) if (p.t === 'b' && !p.on && p.x > x - 22 && p.x < x + w + 22 && p.y > y && p.y - 46 < y + h) { p.on = true; p.im!.destroy(); this.fx.burst(p.x, p.y - 24, { n: 16, tex: 'shard', col: [this.wd.top, this.wd.ground], add: false, sp: [140, 460], g: 1200, s0: 0.45, s1: 0.2, vr: 12, life: [0.5, 0.9] }); sfx('hit'); for (let i = 0; i < 4; i++) this.picks.push(new Pickup(this, 'spark', p.x, p.y - 24, true)); if (Math.random() < 0.16) this.picks.push(new Pickup(this, 'heart', p.x, p.y - 24, true)); }
    const x0 = Math.floor(x / TILE), x1 = Math.floor((x + w) / TILE), y0 = Math.floor(y / TILE), y1 = Math.floor((y + h) / TILE); if (x1 - x0 > 40) return;
    for (let ty = Math.max(0, y0); ty <= Math.min(ROWS - 1, y1); ty++) for (let tx = Math.max(0, x0); tx <= x1; tx++) { if (this.phys.at(tx, ty) !== T.Break) continue; const k = tx + ',' + ty, n = (this.tileHp.get(k) ?? 3) - (heavy ? 3 : 1); this.tileHp.set(k, n); const cx = tx * TILE + 24, cy = ty * TILE + 24; this.fx.burst(cx, cy, { n: n > 0 ? 4 : 14, tex: 'shard', col: [this.wd.ground, this.wd.top], add: false, sp: [100, 420], g: 1200, s0: 0.4, s1: 0.15, vr: 10, life: [0.4, 0.9] }); if (n <= 0) { this.phys.set(tx, ty, T.Empty); this.retile(tx, ty); sfx('slam'); this.fx.shake(5); } else sfx('hit'); }
  }
  collect(p: Pickup) { const h = this.hero; if (p.kind === 'spark') { this.sparksGot += p.val; save.sparks += p.val; h.en = Math.min(h.maxEn, h.en + 2.5); sfx('spark'); this.fx.burst(p.x, p.y, { n: 4, tex: 'streak', col: '#ffd98a', sp: [60, 200], s0: 0.35, stretch: true, life: [0.12, 0.25] }); } else if (p.kind === 'heart') { h.heal(28); sfx('heart'); this.fx.burst(p.x, p.y, { n: 12, col: ['#ff5f7a', '#ffd98a'], ang: -1.57, spread: 2, sp: [60, 240], s0: 0.4 }); } else { this.frags[p.idx] = true; sfx('frag'); this.fx.ring(p.x, p.y, 120, this.wd.sun); this.fx.explode(p.x, p.y, 50, this.wd.sun); this.hitstop = 0.06; vibrate(30); bus.emit('frag', this.frags.filter(Boolean).length); } }
  onKill(_f: Foe) {}
  /** Nemici dell'imboscata ancora da battere: quelli in arrivo più quelli davvero in campo. */
  private ambushLeft() { return this.ambush!.n + this.foes.reduce((a, f) => a + (f.ambush && !f.dead ? 1 : 0), 0); }

  /* ───── ciclo ───── */
  update(_t: number, ms: number) {
    if (!this.ready) return; pollPad(); let raw = Math.min(ms / 1000, 1 / 20); if (this.paused) { return; } raw *= this.slowmo;
    this.hitstop -= raw; const frozen = this.hitstop > 0; let ws = this.slowT > 0 ? 0.24 : 1; this.fx.begin();
    if (this.cut) { this.cutW -= raw; for (let g = 0; g < 8 && this.cut && this.cutW <= 0; g++) { const r = this.cut.next(); if (r.done) { this.cut = null; this.cutW = 0; } else this.cutW += r.value; } }
    const dt = frozen ? 0 : raw; this.slowT = Math.max(0, this.slowT - dt); this.heroSlow = Math.max(0, this.heroSlow - dt); if (this.state === 'cut') ws = this.boss?.defeated ? 1 : 0; if (this.state === 'dead') ws = 0.4;
    if (dt > 0) {
      if (this.state === 'play') this.time0 += dt; const n = dt > 1 / 75 ? 2 : 1, h = dt / n;
      for (let i = 0; i < n; i++) { this.phys.step(h * ws); this.hero.update(h * (this.heroSlow > 0 ? 0.55 : 1)); if (this.landQ && (this.hero.b.grounded || this.hero.b.vy > 60)) { if (!this.hero.b.grounded) this.hero.b.vy = 1150; else { const f = this.landQ; this.landQ = null; f(); } } }
      for (let i = this.timers.length - 1; i >= 0; i--) if ((this.timers[i].t -= dt) <= 0) { const [q] = this.timers.splice(i, 1); q.f(); }
      const v = this.view; for (const f of this.foes) if (!f.dead && (f.ambush || (f.x > v.x - 320 && f.x < v.x + v.w + 320))) f.update(dt * ws); this.foes = this.foes.filter((f) => !f.dead);
      if (this.state !== 'cut' || this.boss?.defeated) this.boss?.update(dt * ws); for (const s of [...this.shots]) if (s.alive) s.update(dt * (s.hero ? 1 : ws)); this.shots = this.shots.filter((s) => s.alive); for (const z of [...this.zones]) if (z.alive) z.update(dt * (z.o.hero ? 1 : ws)); this.zones = this.zones.filter((z) => z.alive);
      for (const p of this.picks) if (p.alive && (p.loose || Math.abs(p.x - this.hero.x) < 1100)) p.update(dt); this.picks = this.picks.filter((p) => p.alive); this.updateProps(dt, ws);
    } else { this.hero.animate(0); this.boss?.draw(0, 0); this.zones.forEach((z) => z.update(0)); }
    this.shadows(); this.fx.update(dt, raw); this.eclipsePulse = Math.max(0, this.eclipsePulse - raw * 0.45); if (!this.boss?.defeated && !this.demo) this.bg.eclipse = damp(this.bg.eclipse, this.hero.totalT > 0 ? 1 : Math.min(1, this.eclipsePulse * 1.6), 6, raw); this.camera(raw); this.bg.update(dt * (ws * 0.7 + 0.3), this.view, this.lv.width); this.lighting(); if (this.slowT > 0) { const g = this.fx.gA, v = this.view; g.fillStyle(0x1fa59b, 0.11).fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); } bus.emit('frame', this);
  }
  private shadows() { const g = this.fx.gB, s = (x: number, y: number, w: number) => { const f = this.floorAt(x, y); const k = clamp(1 - (f - y) / 260, 0, 1); if (k > 0 && f < ROWS * TILE) g.fillStyle(0x0a0418, 0.34 * k).fillEllipse(x, f + 2, w * (0.6 + 0.4 * k), 9); }; if (this.hero.alive) s(this.hero.x, this.hero.y, 58); for (const f of this.foes) s(f.x, f.y, f.w * 1.35); }
  private camera(dt: number) {
    const W = this.scale.width, H = this.scale.height; let z = Math.min(H / VIEW_H, W / 620); z = Math.max(z, W / 1320); const side = input.touch && W > H, arena = this.kind === 2 && side && !this.focus && !this.demo; const tall = this.kind === 2 && W < H && !this.focus && !this.demo && !!this.boss; if (arena) z *= 0.93; if (tall) z *= 0.84; const zz = z * this.zoomK, v = this.view, h = this.hero; v.w = W / zz; v.h = H / zz;
    this.look = damp(this.look, h.facing * 70 + h.b.vx * 0.16, 2.2, dt); const F = this.focus; let tx = (F ? F.x : h.x + this.look + (side ? 46 : 0) + (tall ? clamp((this.boss!.x - h.x) * 0.45, -190, 190) : 0)) - v.w / 2, ty = (F ? F.y : h.y - 60) - v.h * 0.56; const l = this.bounds.l - (this.kind === 2 ? 24 : 0), r = this.bounds.r + (this.kind === 2 ? 24 : 0), bot = ROWS * TILE + Math.max(0, v.h - VIEW_H) * 0.3;
    if (r - l < v.w + (arena ? 130 : 0)) tx = arena ? l + 4 : (l + r) / 2 - v.w / 2; else tx = clamp(tx, l, r - v.w); if (F && this.boss?.defeated) tx = F.x - v.w / 2; ty = Math.min(ty, bot - v.h); if (!F && h.b.grounded === false && ty > v.y - 1 && ty < v.y + 40) ty = v.y; if (!this.demo) ty = clamp(ty, bot - v.h - 210, bot - v.h); else if (F) ty = F.y - v.h * 0.56; const kx = this.zoomK !== 1 || F ? 4.5 : 8; v.x = this.camInit ? damp(v.x, tx, kx, dt) : tx; v.y = this.camInit ? damp(v.y, ty, 5, dt) : ty; this.camInit = true;
    const s = this.fx.shakeAmt, ox = s ? rand(-s, s) * 0.5 : 0, oy = s ? rand(-s, s) * 0.5 : 0, c = this.cameras.main; c.setZoom(zz); c.setScroll(v.x + ox - (W - v.w) / 2, v.y + oy - (H - v.h) / 2);
  }
  camInit = false; private snapView() { this.camInit = false; this.camera(0.016); }
  private lighting() {
    const d = this.dark; if (!d) return; const v = this.view, S = v.w / 320, e = (x: number, y: number, r: number, a = 1) => { if (x < v.x - r || x > v.x + v.w + r) return; this.lamp.setScale((r * 2) / 64 / S).setAlpha(a); d.erase(this.lamp, (x - v.x) / S, (y - v.y) / S); }; d.setPosition(v.x, v.y).setScale(S, v.h / 180); this.lamp.setOrigin(0.5); d.clear(); d.fill(0x0a0316, this.kind === 2 ? 0.62 : 0.8);
    e(this.hero.x, this.hero.y - 44, 230 + Math.sin(this.time0 * 3) * 8); e(this.hero.x, this.hero.y - 44, 130); for (const l of this.lamps) { e(l.x, l.y, l.r); e(l.x, l.y, l.r * 0.5); } for (const s of this.shots) e(s.x, s.y, 90); for (const f of this.foes) e(f.x, f.y - 30, 84, 0.85); if (this.boss && this.boss.alpha > 0.1) e(this.boss.x, this.boss.y - 70, 170); for (const z of this.zones) e(z.x, z.y - 20, 130, 0.9); for (const p of this.picks) e(p.x, p.y, 52, 0.8); for (const p of this.props) if (p.t === 'K' || p.t === 'E' || p.t === 'Q' || p.t === 'R') e(p.x, p.y - 80, 170);
  }
  private updateProps(dt: number, ws: number) {
    const h = this.hero, g = this.fx.gA, v = this.view, play = this.state === 'play'; this.phys.plats.forEach((p: Plat, i) => { const im = this.platIm[i]; im.setPosition(p.x + (p.kind === 'crumble' && p.touched && p.on ? rand(-2, 2) : 0), p.y); if (p.kind === 'crumble') { im.setAlpha(damp(im.alpha, p.on ? 1 : 0, 16, dt)); if (p.touched && p.on && Math.random() < 0.3) this.fx.dust(p.x + 24, p.y + 16, 1); } else if (p.kind[0] === 't') { im.setAlpha(damp(im.alpha, p.on ? (p.t > 0.52 ? 0.55 + 0.45 * Math.sin(p.t * 160) : 1) : 0.12, 18, dt)); } });
    while (this.tips.length && play && h.x > this.tips[0].x * TILE) bus.emit('tip', this.tips.shift()!.id);
    for (const p of this.props) {
      if (p.x < v.x - 260 || p.x > v.x + v.w + 260) continue; p.k += dt * ws; const dx = Math.abs(h.x - p.x), alive = h.alive && play;
      switch (p.t) {
        case 'K': { const a = p.on ? 1 : 0.18; g.fillStyle(0xffb84d, 0.12 * a + 0.04 * Math.sin(p.k * 3)).fillCircle(p.x, p.y - 92 + 1, 60); if (p.on) { g.fillStyle(0xffffff, 0.9).fillCircle(p.x, p.y - 91, 10 + Math.sin(p.k * 4) * 1.5); if (Math.random() < 0.3) this.fx.burst(p.x, p.y - 92, { n: 1, col: ['#ffb84d', '#ff7b3a'], ang: -1.57, spread: 1, sp: [40, 120], s0: 0.35, r: 12 }); } else if (alive && dx < 46 && Math.abs(h.y - p.y) < 90) { p.on = true; this.check = this.props.filter((q) => q.t === 'K').indexOf(p); h.heal(h.maxHp * 0.35); h.en = h.maxEn; sfx('check'); vibrate(25); this.fx.ring(p.x, p.y - 92, 190, '#ffb84d', 0.5, 16); this.fx.explode(p.x, p.y - 92, 60, '#ffb84d'); save.current = { stage: this.stage, check: this.check, frags: [...this.frags], time: this.time0 }; persist(); bus.emit('check'); } break; }
        case 'E': { const y = p.y - 106; for (let i = 0; i < 4; i++) { g.fillStyle(hex([this.wd.sun, this.wd.accent, '#ffffff', this.wd.sun][i]), 0.2).fillEllipse(p.x, y, 146 - i * 30 + Math.sin(p.k * 3 + i) * 8, 146 - i * 30 + Math.cos(p.k * 3 + i) * 8); } if (Math.random() < 0.5) this.fx.burst(p.x, y, { n: 1, tex: 'streak', col: [this.wd.sun, '#fff'], r: 90, sp: [0, 20], s0: 0.5, life: [0.4, 0.7], to: () => ({ x: p.x, y }) }); if (alive && dx < 38 && h.b.y > p.y - 120) this.finish(p.x, y); break; }
        case 'S': { if (p.a > 0) p.a -= dt; p.im!.setScale(0.5, 0.5 * (p.a > 0 ? 1 + Math.sin(p.a * 30) * 0.3 : 1)); if (alive && h.b.vy >= 0 && dx < 36 && h.y > p.y - 34 && h.y <= p.y + 4) { h.b.vy = -1240; h.b.grounded = false; h.b.plat = null; h.m.jumps = 0; h.m.airDodge = true; h.m.rising = false; h.plunge = false; p.a = 0.35; sfx('spring'); this.fx.ring(p.x, p.y - 26, 60, this.wd.accent, 0.3); this.fx.dust(p.x, p.y, 6); } break; }
        case 'U': if (Math.random() < 0.55) this.fx.burst(p.x + rand(-58, 58), p.y + rand(-40, 60), { n: 1, tex: 'streak', col: ['#ffffff', this.wd.accent], ang: -1.57, spread: 0.06, sp: [420, 640], s0: 0.7, s1: 0.4, stretch: true, life: [0.5, 0.8], drag: 0, a: 0.5 }); g.fillStyle(0xffffff, 0.035).fillRect(p.x - 60, p.y - TILE * 7.5, 120, TILE * 10); break;
        case 'P': { const top = p.y + 70, bot = GROUND * TILE, c = (p.k + p.tx * 0.61) % 3.1; let y = top; if (c > 1.35 && c < 1.75) y = top + Math.sin(c * 90) * 2.6; else if (c >= 1.75 && c < 1.9) y = lerp(top, bot, (c - 1.75) / 0.15); else if (c >= 1.9 && c < 2.3) y = bot; else if (c >= 2.3) y = lerp(bot, top, (c - 2.3) / 0.8); if (c >= 1.9 && p.a === 0) { p.a = 1; sfx('crush'); this.fx.shake(7); this.fx.dust(p.x, bot, 12); } if (c < 1.35) p.a = 0; p.im!.setY(y); this.fx.gB.lineStyle(20, 0x160d22, 1).lineBetween(p.x, p.y - 400, p.x, y - 120); if (c > 1.35 && c < 1.75) this.fx.gB.fillStyle(0xff3a20, 0.18).fillRect(p.x - 46, top, 92, bot - top); if (alive && c > 1.75 && c < 2.35 && h.touch(p.x - 42, y - 56, 84, 58)) h.hurt(20, sign(h.x - p.x)); break; }
        case 'L': { const c = (p.k + p.tx * 0.43) % 3.3, y0 = p.y - TILE + 32, y1 = this.floorAt(p.x, p.y + 10), on = c > 1.8; g.lineStyle(2, hex(this.wd.accent), c > 1.1 && !on ? 0.4 + 0.4 * Math.sin(c * 50) : 0.12).lineBetween(p.x, y0, p.x, y1); if (on) { if (p.a === 0) { p.a = 1; sfx('beam'); } const w = 15 + Math.sin(p.k * 50) * 2; g.fillStyle(hex(this.wd.accent), 0.35).fillRect(p.x - w, y0, w * 2, y1 - y0); g.fillStyle(0xffffff, 0.95).fillRect(p.x - w * 0.36, y0, w * 0.72, y1 - y0); g.fillStyle(hex(this.wd.accent), 0.8).fillEllipse(p.x, y1, 56, 12); if (alive && h.touch(p.x - 11, y0, 22, y1 - y0)) h.hurt(14, sign(h.x - p.x)); } else p.a = 0; break; }
        case 'I': { if (p.on) { p.a += dt * ws; if (p.a < 0.45) p.im!.setX(p.x + rand(-2, 2)); else { const y = p.y - TILE + 900 * (p.a - 0.45) ** 2, f = GROUND * TILE - 70; if (y < f) { p.im!.setPosition(p.x, y); if (alive && h.touch(p.x - 13, y, 26, 78)) h.hurt(14, sign(h.x - p.x)); } else if (p.im!.visible) { p.im!.setVisible(false); this.fx.burst(p.x, GROUND * TILE - 20, { n: 16, tex: 'shard', col: ['#ffffff', '#9fe6ff'], add: false, ang: -1.57, spread: 2.6, sp: [120, 420], g: 1100, s0: 0.42, vr: 9, life: [0.4, 0.8] }); sfx('clang'); } if (p.a > 4) { p.on = false; p.a = 0; p.im!.setPosition(p.x, p.y - TILE).setVisible(true).setAlpha(0); } } } else { p.im!.setAlpha(Math.min(1, p.im!.alpha + dt * 2)); if (p.im!.y !== p.y - TILE) p.im!.setY(p.y - TILE); if (alive && dx < 74 && p.im!.alpha >= 1) { p.on = true; p.a = 0; sfx('tele'); } } break; }
        case 'G': p.im!.setRotation(Math.sin(p.k * 2) * 0.25); break;
        case 'Q': case 'R': { p.im!.setScale(0.5 * (1 + Math.sin(p.k * 3) * 0.03), 0.5); p.a = Math.max(0, p.a - dt); if (Math.random() < 0.25) this.fx.burst(p.x, p.y, { n: 1, tex: 'paper', col: ['#fbf3e2', this.wd.accent], add: false, r: 40, sp: [10, 60], s0: 0.25, vr: 6, life: [0.4, 0.8] }); if (alive && p.a <= 0 && p.mate && dx < 24 && Math.abs(h.y - 40 - p.y) < 58) { const m = p.mate; m.a = p.a = 1.1; h.b.x = m.x + h.facing * 26; h.b.y = m.y + 52; h.b.vy = -80; h.b.plat = null; h.inv = Math.max(h.inv, 0.5); h.cape.init = false; sfx('soglia'); this.fx.ring(m.x, m.y, 100, this.wd.accent); this.fx.flash(this.wd.accent, 0.2); } break; }
        case 'A': if (alive && !p.on && dx < 60) { p.on = true; const c = this.lv.chunks.find((q) => p.x >= q.x0 && p.x < q.x1)!; this.startAmbush(c.x0, c.x1); } break;
      }
    }
    if (this.ambush && this.ambushLeft() <= 0) { this.ambush.k -= dt; if (this.ambush.k < 0) this.nextWave(); }
  }
  private startAmbush(l: number, r: number) { this.bounds = { l, r }; const bars = [l + 10, r - 10].map((x) => this.add.image(x, GROUND * TILE, 'o-bars').setOrigin(0.5, 1).setScale(0.6, 0.02).setDepth(36)); bars.forEach((b) => this.tweens.add({ targets: b, scaleY: 0.75, duration: 260, ease: 'Back.out' })); this.ambush = { l, r, wave: 0, n: 0, bars, k: 0.6 }; sfx('gate'); this.fx.shake(8); bus.emit('ambush', true); }
  private nextWave() {
    const a = this.ambush!; const total = this.kind === 0 ? 2 : 3; if (a.wave >= total) { a.bars.forEach((b) => this.tweens.add({ targets: b, scaleY: 0, duration: 300, onComplete: () => b.destroy() })); this.bounds = { l: 0, r: this.lv.width }; this.ambush = null; sfx('check'); this.picks.push(new Pickup(this, 'heart', (a.l + a.r) / 2, GROUND * TILE - 100, true)); for (let i = 0; i < 12; i++) this.picks.push(new Pickup(this, 'spark', (a.l + a.r) / 2, GROUND * TILE - 100, true)); bus.emit('ambush', false); return; }
    const W = this.world, pool: FoeKind[] = (['fante', 'fante', 'tiratore', 'volante', 'saltatore', 'bomba', 'scudiero'] as FoeKind[]).slice(0, clamp(3 + Math.ceil(W * 0.8) + this.kind, 3, 7)), n = Math.min(6, 3 + Math.floor(W / 4) + (a.wave > 0 ? 1 : 0)); a.wave++; a.n = n; a.k = 0.5;
    for (let i = 0; i < n; i++) { const k = i === 0 && a.wave === total && W > 1 ? 'scudiero' : pick(pool); let x = rand(a.l + 90, a.r - 90); if (Math.abs(x - this.hero.x) < 170) x = clamp(this.hero.x + (x < this.hero.x ? -210 : 210), a.l + 60, a.r - 60); this.later(i * 0.16, () => { if (this.ambush) this.ambush.n--; if (this.ambush) this.spawnFoe(k, x, k === 'volante' ? GROUND * TILE - 170 : GROUND * TILE, true); }); } bus.emit('wave', { i: a.wave, n: total });
  }

  /* ───── sequenze ───── */
  private rank() { const par = this.kind === 2 ? 80 + this.world * 5 : 165, s = 100 - this.hero.hits * 6 - Math.max(0, (this.time0 - par) / par) * 40; return s >= 82 ? 3 : s >= 60 ? 2 : s >= 35 ? 1 : 0; }
  private record(power?: string): Result {
    const old = save.stages[this.stage], first = !old, rank = this.rank(), bonus = Math.round((this.kind === 2 ? 150 + this.world * 40 : 50 + this.world * 12) * (first ? 1 : 0.35) * (1 + rank * 0.15)); save.sparks += bonus; const fr = this.kind === 2 ? [] : this.frags.map((f, i) => f || !!old?.frags[i]); save.stages[this.stage] = { time: old ? Math.min(old.time, this.time0) : this.time0, frags: fr, rank: Math.max(rank, old?.rank ?? 0) }; save.unlocked = Math.max(save.unlocked, Math.min(35, this.stage + 1)); save.current = null; save.tot.time += this.time0;
    if (power && !save.powers.includes(power)) { save.powers.push(power); const i = save.loadout.indexOf(null); if (i >= 0 && power !== 'totale') save.loadout[i] = power; } persist(true); return { stage: this.stage, time: this.time0, hits: this.hero.hits, kills: this.kills, sparks: this.sparksGot, frags: this.frags, rank, power, first, bonus };
  }
  private finish(x: number, y: number) { this.state = 'cut'; const r = this.record(); duck(0.4); sfx('win'); this.cutW = 0; this.cut = this.gateOut(x, y, r); }
  private *gateOut(x: number, y: number, r: Result): Generator<number, void, void> { const h = this.hero; bus.emit('bars', true); h.pose = 'float'; h.b.vx = h.b.vy = 0; this.fx.ring(x, y, 220, this.wd.sun, 0.6, 18); for (let i = 0; i < 34; i++) { h.b.x = lerp(h.b.x, x, 0.12); h.b.y = lerp(h.b.y, y + 46, 0.1); h.b.vy = 0; h.b.vx = 0; h.rig.scale = lerp(0.88, 0.2, smooth(i / 34)); yield 0.018; } this.fx.explode(x, y, 130, this.wd.sun); this.fx.flash(this.wd.sun, 0.6); h.rig.root.setVisible(false); h.cape.g.setVisible(false); yield 0.7; this.state = 'done'; bus.emit('bars', false); bus.emit('result', r); }
  private *bossIntro(): Generator<number, void, void> {
    const b = this.boss!, h = this.hero; input.blocked = true; bus.emit('bars', true); h.script = { x: 1 }; yield 0.55; h.script = { x: 0 }; this.focus = { x: b.x - 60, y: b.y - b.h * 0.3 }; this.zoomK = this.scale.width > this.scale.height ? 1.35 : 1.1; yield 0.5; b.pose = 'roar'; sfx('roar'); this.fx.shake(10); bus.emit('bossIntro', this.world); for (let i = 0; i < 26; i++) { yield 0.1; if (this.skip) break; } this.skip = false; b.pose = 'idle'; this.focus = null; this.zoomK = 1; bus.emit('bossGo'); yield 0.35; bus.emit('bars', false); h.script = null; input.blocked = false; input.flush(); this.state = 'play'; playMusic(this.world, 'boss'); b.start();
  }
  skip = false;
  /** Il cuore del gioco: il tempo si ferma, il re si avvicina, il sole si spegne, il potere passa di mano. */
  dropHeart(x: number, y: number) { this.picks.push(new Pickup(this, 'heart', x, y, true)); }
  bossDown() {
    const b = this.boss!, id = POWERS[this.world].id, isNew = !save.powers.includes(id); this.foes.forEach((f) => !f.dead && f.die(1)); this.timers = []; this.hero.orbs = []; this.hero.beamT = this.hero.shieldT = this.hero.zipT = 0; this.landQ = null; this.hitstop = 0.42; this.bg.front(1.35); this.fx.flash('#ffffff', 0.9); this.fx.shake(24); this.fx.ring(b.x, b.y - b.h / 2, 520, this.wd.sun, 0.9, 24); sfx('kill'); sfx('boom'); vibrate([80, 50, 80]); duck(0.12, 0.2); this.state = 'cut'; input.blocked = true; const r = this.record(id); this.cutW = 0; this.cut = this.absorb(r, isNew);
  }
  private *absorb(r: Result, isNew: boolean): Generator<number, void, void> {
    const b = this.boss!, h = this.hero, P = POWERS[this.world], c = P.color, side = h.x < b.x ? -1 : 1; bus.emit('bars', true); bus.emit('absorb', 'start'); h.pose = ''; h.plunge = false; h.atk = 0; h.b.vx = 0; h.inv = 0; h.hurtT = 0; h.slowFix(); yield 0.12;
    this.zoomK = this.scale.width > this.scale.height ? 1.42 : 1.12; const tx = clamp(b.x + side * (b.w / 2 + 74), this.bounds.l + 40, this.bounds.r - 40); this.focus = { x: (tx + b.x) / 2, y: b.floorY - 78 }; h.script = { x: 0 };
    for (let i = 0; i < 38 && Math.abs(h.x - tx) > 7; i++) { const d = sign(tx - h.x); h.m.facing = d as number; const far = Math.abs(tx - h.x); if (far > 260) { h.b.x += d * far * 0.12; } h.script.x = d * clamp(far / 90, 0.35, 1); yield 0.018; } h.script.x = 0; h.b.vx = 0; h.m.facing = -side; h.pose = 'grab'; yield 0.2; sfx('absorb'); vibrate([20, 60, 20, 60, 20, 60, 40]);
    const core = () => h.rig.at('torso', 1, -20); h.eyeTmp = hex(P.eye); for (let i = 0; i < 66; i++) { const k = i / 66; this.bg.eclipse = smooth(k * 1.08); this.bg.sunY = lerp(0.27, 0.4, smooth(k)); this.bg.sunX = lerp(0.72, this.scale.width > this.scale.height ? 0.72 : 0.54, k); const s = { x: b.x + rand(-b.w * 0.4, b.w * 0.4), y: b.y - rand(10, b.h * 0.8) }; this.fx.burst(s.x, s.y, { n: 3, tex: 'streak', col: [c, '#ffffff'], ang: -1.57, spread: 2.4, sp: [80, 320], s0: 0.9, s1: 0.2, life: [0.4, 0.7], to: core }); if (i % 6 === 0) { const q = core(); this.fx.bolt(s.x, s.y, q.x, q.y, c, 5, 0.2, 18); this.fx.shake(2 + k * 7); } const q = core(); this.fx.burst(q.x, q.y, { n: 1, tex: 'glow', col: c, sp: [0, 0], s0: 1 + k * 3.2, life: [0.1, 0.16] }); h.eyeT = 3; b.alpha = lerp(1, 0.32, k); yield 0.024; }
    this.bg.eclipse = 1; this.hitstop = 0.1; this.fx.flash(c, 0.85); this.fx.shake(20); h.reskin(); h.pose = 'float'; h.eyeT = 4; const q = core(); for (let i = 0; i < 3; i++) this.fx.ring(q.x, q.y, 220 + i * 170, i % 2 ? '#ffffff' : c, 0.6 + i * 0.16, 20); this.fx.burst(q.x, q.y, { n: 46, tex: 'streak', col: [c, '#ffffff'], sp: [300, 1000], s0: 1.1, stretch: true, life: [0.4, 0.9] }); bus.emit('absorb', { power: P, isNew }); const wide = this.scale.width > this.scale.height; this.focus = { x: h.x - (wide ? 150 : 0), y: h.y - (wide ? 92 : 20) }; if (wide) this.zoomK = 1.6;
    for (let i = 0; i < 34; i++) { const z = core(); this.fx.burst(z.x, z.y + 30, { n: 1, tex: 'streak', col: [c, '#fff'], ang: -1.57, spread: 0.25, r: 44, sp: [180, 460], s0: 0.7, stretch: true }); yield 0.034; } h.pose = 'king'; this.fx.dust(h.x, h.y, 10); sfx('slam'); this.fx.shake(7); duck(0.6, 0.6); for (let i = 0; i < 26; i++) { yield 0.05; if (this.skip) break; } this.skip = false; this.state = 'done'; bus.emit('bars', false); input.blocked = false; bus.emit('result', r);
  }
  heroDied() { this.state = 'dead'; this.slowmo = 0.45; save.tot.deaths++; persist(); duck(0.25); this.cutW = 0; this.cut = this.deathCut(); }
  private *deathCut(): Generator<number, void, void> { yield 0.55; this.slowmo = 1; bus.emit('dead', this); }
}
