import { setHeat, sfx } from '../core/audio';
import { bus } from '../core/bus';
import { clamp, rng, sign } from '../core/math';
import { captive } from '../core/realm';
import { persist, rules, save } from '../core/save';
import { BOONS, type Boon } from '../data/realm';
import { WORLDS } from '../data/worlds';
import { playMusic } from '../core/audio';
import { Boss } from './boss';
import type { FoeKind } from '../art/enemies';
import type { Elite } from './foes';
import type { GameScene } from './scene';

/** Da una parola qualsiasi a un numero: la stessa parola produce sempre la stessa sfida. */
export const seedOf = (s: string) => { let h = 2166136261; for (const c of s.trim().toUpperCase()) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; return (h >>> 0) % 2147483646 + 1; };
export const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`; };
/** Il mondo in cui si combatte: libero fra quelli conquistati, oppure deciso dalla parola della sfida. */
export const arenaWorld = (seed: string) => { if (seed) return seedOf(seed) % 10; const own = WORLDS.map((w) => w.id).filter((w) => captive(w) && w !== 10); return own.length ? own[(Math.random() * own.length) | 0] : 0; };
export interface ArenaResult { train?: boolean; world?: number; levels?: number; wave: number; score: number; kills: number; serie: number; sparks: number; best: boolean; seed: string; boons: string[] }
const ORDER: FoeKind[] = ['fante', 'tiratore', 'saltatore', 'volante', 'giostra', 'bomba', 'mortaio', 'scudiero', 'araldo'];

/** L'Arena: ondate senza fine, un favore ogni due, un custode ogni cinque. */
export class ArenaRun {
  wave = 0; left = 0; queue: { k: FoeKind; e: Elite; x: number }[] = []; gap = 1.4; spawnT = 0; got: string[] = []; r: () => number; kills = 0; sparks = 0; over = false;
  constructor(public s: GameScene, public seed: string, public train = false) { this.r = seed ? rng(seedOf(seed)) : Math.random; }
  get score() { return Math.max(0, this.wave - 1) * 100 + this.kills * 10 + this.s.hero.serieMax * 4; }
  begin() { setHeat(1); bus.emit('wave', { i: 0, n: 0 }); }
  killed() { this.kills++; }
  update(dt: number) {
    const s = this.s; if (this.over || s.state !== 'play') return;
    if (this.queue.length && (this.spawnT -= dt) <= 0 && s.foes.length < 6) { const q = this.queue.shift()!; this.spawnT = 0.28; let x = q.x; if (Math.abs(x - s.hero.x) < 170) x = clamp(s.hero.x + sign(s.mid() - s.hero.x) * 230, s.bounds.l + 70, s.bounds.r - 70); s.spawnFoe(q.k, x, 11 * 48 - (q.k === 'volante' ? 170 : 0), true, q.e); }
    if (this.wave && (this.queue.length || s.foes.length || s.boss)) { this.gap = 0.9; return; }
    if ((this.gap -= dt) > 0) return; if (this.wave) this.clear(); else this.next();
  }
  /** Allenamento: cinque ondate brevi nel mondo del prossimo custode, pagate quanto basta per salire di livello. */
  static WAVES = 5;
  private clearTrain() {
    const s = this.s, n = this.wave, last = n >= ArenaRun.WAVES, pay = Math.round((8 + s.world * 8) * (last ? 2 : 1)); this.sparks += pay; save.sparks += pay; s.hero.heal(s.hero.maxHp * 0.12); sfx(last ? 'win' : 'check'); if (last) { this.gap = 9; s.state = 'cut'; bus.emit('trained'); s.later(0.9, () => this.end()); } else this.next();
  }
  private clear() {
    if (this.train) return this.clearTrain(); const s = this.s, n = this.wave, pay = 12 + n * 4; this.sparks += pay; save.sparks += pay; s.hero.heal(s.hero.maxHp * 0.08); sfx('check');
    if (n % 2 === 0) { const pool = BOONS.filter((b) => this.got.filter((g) => g === b.id).length < b.max), pick: Boon[] = []; while (pick.length < 3 && pool.length) pick.push(pool.splice((this.r() * pool.length) | 0, 1)[0]); s.paused = true; bus.emit('boon', { pick, wave: n }); } else this.next();
  }
  choose(id: string) {
    const h = this.s.hero; this.got.push(id); h.boons[id] = (h.boons[id] ?? 0) + 1; if (id === 'cura') h.heal(h.maxHp * 0.5); if (id === 'vita') { h.maxHp += 30; h.heal(30); } if (id === 'corona') h.crown = 1; sfx('buy'); this.s.fx.ring(h.x, h.y - 44, 160, h.skin.glow, 0.5, 14); this.next();
  }
  private next() {
    const s = this.s, n = ++this.wave, r = this.r; this.gap = 0.9; this.spawnT = 0.3; bus.emit('wave', { i: n, n: 0 }); if (n % 5 === 0 && !this.train) return this.guardian(n);
    const t = this.train ? s.world : 0, pool = ORDER.slice(0, Math.min(ORDER.length, 2 + Math.ceil(n * 0.7) + (t >> 1))), count = this.train ? 3 + (n >> 1) + Math.min(2, t >> 2) : Math.min(14, 3 + Math.floor(n * 0.75)); let herald = false;
    for (let i = 0; i < count; i++) { let k = pool[(r() * pool.length) | 0]; if (k === 'araldo') { if (herald) k = 'fante'; herald = true; } const e: Elite = n > 2 && r() < Math.min(0.3, 0.05 + n * 0.015) && k !== 'bomba' && k !== 'araldo' ? (['furia', 'tempra', 'vendetta'] as const)[(r() * 3) | 0] : ''; this.queue.push({ k, e, x: s.bounds.l + 90 + r() * (s.bounds.r - s.bounds.l - 180) }); }
  }
  /** Ogni cinque ondate una delle anime prese torna a combattere, in prova. */
  private guardian(n: number) {
    const s = this.s, pool = this.seed ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(captive), id = pool[(this.r() * pool.length) | 0] ?? 0, x = clamp(s.hero.x + sign(s.mid() - s.hero.x) * 330, s.bounds.l + 90, s.bounds.r - 90); s.shadeIds.add(id);
    const b = new Boss(s, id, x, 11 * 48).temper((0.5 + n * 0.035) * (1000 / [1100, 2400, 2950, 3500, 4700, 4800, 5700, 6200, 11500, 9400][id]), (0.55 + n * 0.02) * (30 / [13, 31, 34, 37, 33, 30, 45, 40, 77, 65][id]), 0.95); s.boss = b; b.didUlt = n < 10; s.fx.explode(x, 11 * 48 - 60, 140, WORLDS[id].sun); s.fx.shake(12); sfx('roar'); bus.emit('bossName', WORLDS[id].boss); playMusic(id, 'boss'); setHeat(1); b.start();
  }
  bossDown() { const s = this.s, b = s.boss!; s.hitstop = 0.25; s.fx.flash('#ffffff', 0.7); s.fx.explode(b.x, b.y - b.h / 2, 190, WORLDS[b.id].sun); s.fx.shake(20); sfx('kill'); sfx('boom'); b.dropClones(); b.rig.destroy(); s.boss = null; this.kills += 10; bus.emit('bossGone'); s.dropHeart(b.x, b.y - 60); s.dropHeart(b.x, b.y - 80); playMusic(s.world, 'level'); setHeat(1); }
  end() {
    if (this.over) return; this.over = true; if (this.train) { persist(true); bus.emit('arena', { train: true, world: this.s.world, wave: this.s.hero.alive ? ArenaRun.WAVES : Math.max(0, this.wave - 1), score: 0, kills: this.kills, serie: this.s.hero.serieMax, sparks: this.sparks + this.s.sparksGot, best: false, seed: '', boons: [] } satisfies ArenaResult); return; } const a = save.arena, wave = Math.max(0, this.wave - 1), sc = this.score, best = this.seed === today() ? sc > (a.day === this.seed ? a.dayBest : 0) : !this.seed && sc > a.score; a.runs++; if (this.seed === today()) { a.dayBest = Math.max(a.day === this.seed ? a.dayBest : 0, sc); a.day = this.seed; } if (!this.seed) { a.best = Math.max(a.best, wave); a.score = Math.max(a.score, sc); }
    persist(true); const res: ArenaResult = { wave, score: sc, kills: this.kills, serie: this.s.hero.serieMax, sparks: this.sparks + this.s.sparksGot, best, seed: this.seed, boons: this.got }; bus.emit('arena', res);
  }
}
export const fairPlay = (v: boolean) => { rules.fair = v; };
