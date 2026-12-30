import { heroDef } from '../art/hero';
import { Rig } from '../art/rig';
import { approach, clamp, damp, hex, rand, sign } from '../core/math';
import { input } from '../core/input';
import { sfx, vibrate } from '../core/audio';
import { lvl, save } from '../core/save';
import { bus } from '../core/bus';
import { poor } from '../core/quality';
import { SKINS } from '../data/skins';
import { COMBO_WINDOW, comboOf, POWERS, powerById } from '../data/powers';
import { makeBody, makeMove, HERO, stepHero, TILE, type MoveInput } from '../sim/physics';
import { airborne, locomotion } from './anim';
import { Cape } from './cape';
import { castPower, castCombo, crownBurst, mark } from './powers';
import type { Target } from './entities';
import { Disc, MOVES } from './disc';
import { has, trib, grade, study } from '../core/realm';
import type { Stats } from '../data/realm';
import type { GameScene } from './scene';

/** Pausa fra la fine di una serie e l'inizio della successiva: salto e scatto restano liberi. */
const REST = 0.26;
const FOE_DMG = [0.6, 1, 1.35];
export class Hero {
  b; m = makeMove(); rig: Rig; cape: Cape; alive = true; maxHp: number; hp: number; maxEn: number; en: number; crown = 0; t = 0; ph = 0;
  inv = 0; hurtT = 0; atk = 0; atkT = 0; atkBuf = 0; combo = 0; comboT = 0; rest = 0; atkHit = new Set<Target>(); charge = 0; plunge = false; castT = 0; castPose = ''; land = 0; flip = 0;
  shieldT = 0; strT = 0; beamT = 0; totalT = 0; zipT = 0; zip = { x: 0, y: 0, tg: null as Target | null }; orbs: { a: number; hit: Map<Target, number> }[] = []; orbT = 0; cds: Record<string, number> = {}; lastCast = ''; lastCastT = 0; stealFree = 0;
  safe = { x: 0, y: 0 }; script: { x: number } | null = null; pose = ''; wx = 0; skin; eyeCol: number; eyeT = 0; eyeTmp = 0; power = 1; hits = 0; god = false; markT = 0; perfT = 0; reflexT = 0; serie = 0; serieT = 0; serieMax = 0; serieGap = 0; disc: Disc; move = ''; nose = 0; stats: Stats = { hits: 0, time: 0, serie: 0, perf: 0, fin: 0, disc: 0, air: 0, cast: 0, judg: 0, repel: 0, kills: 0, stop: 0 }; boons: Record<string, number> = {}; saved = false; dashN = 0; dashHit = new Set<Target>(); hitN = 0; ghosts = 0;
  constructor(public s: GameScene, x: number, y: number) {
    this.b = makeBody(x, y, HERO.w, HERO.h); this.skin = SKINS.find((k) => k.id === save.skin) ?? SKINS[0];
    const def = heroDef(this.skin.id, POWERS.map((p) => (save.powers.includes(p.id) ? p.color : '')), '-' + save.powers.length); const cg = s.add.graphics().setDepth(39);
    this.cape = new Cape(cg, this.skin.cloth, this.skin.hem); this.rig = new Rig(s, def); this.rig.root.setDepth(40); this.rig.scale = 0.88; this.eyeCol = hex(this.skin.glow); this.rig.tintOnly('eye', this.eyeCol); this.rig.tintOnly('core', this.eyeCol);
    this.maxHp = 100 + lvl('vita') * 12; this.hp = this.maxHp; this.maxEn = 4 + (lvl('energia') >> 2) + (has('freddo') ? 1 : 0); this.en = 2; this.power = 1; this.safe = { x, y }; this.disc = new Disc(this); this.power *= 1 + grade() * 0.03; if (has('assoluto')) this.power *= 1.2; this.study = study(s); this.m.extra = trib(5) ? 1 : 0;
  }
  boon(id: string) { return this.boons[id] ?? 0; }
  discCol(): [number, number] { return this.strT > 0 ? [0xffb03a, 0xffe0a0] : this.reflexT > 0 ? [0xffffff, hex(this.skin.glow)] : [hex(this.skin.hem), hex(this.skin.glow)]; }
  get x() { return this.b.x; } get y() { return this.b.y; } get facing() { return this.m.facing; }
  lv(id: string) { return lvl('p-' + id); }
  box() { return { x: this.b.x - 13, y: this.b.y - 72, w: 26, h: 68 }; }
  touch(x: number, y: number, w: number, h: number) { const b = this.box(); return this.alive && b.x < x + w && b.x + b.w > x && b.y < y + h && b.y + b.h > y; }
  /** Forza pesa sui colpi, Dominio sui poteri; tutto il resto vale per entrambi. */
  get dmgMul() { return this.base * (1 + lvl('forza') * 0.06); }
  get powMul() { return this.base * (1 + lvl('arte') * 0.06); }
  private get base() { return this.power * this.study * (1 + this.boon('lama') * 0.2) * (this.strT > 0 ? 1.5 : 1) * (this.totalT > 0 ? 1.6 : 1); }
  /** Le braci si riaccendono da sole, piano (una ogni quattordici secondi); colpire fa molto prima. */
  ember(v: number) { if (this.totalT > 0) return; const was = Math.floor(this.en); this.en = Math.min(this.maxEn, this.en + v * (1 + lvl('energia') * 0.06) * [1, 1.25, 1.5][trib(3)] * (1 + this.boon('energia') * 0.5) * (this.s.slowT > 0 && this.lv('ora') > 1 ? 2 : 1)); if (Math.floor(this.en) > was) { sfx('brace'); bus.emit('ember', Math.floor(this.en)); } }
  /** Solo in Facile: chi perde contro un custode torna un po' più forte. */
  study = 1;
  /** Quante braci costa un potere adesso: il secondo di una Congiunzione ne costa una in meno. */
  cost(id: string) { const c = powerById(id).cost; return this.totalT > 0 ? 0 : id === 'orbita' && this.orbs.length ? 0 : id === 'nastro' && this.hook() ? 0 : this.pairs(id) ? Math.max(0, c - 1) : c; }
  pairs(id: string) { return this.lastCastT > 0 && this.lastCast !== id && !!comboOf(this.lastCast, id); }
  private hook() { const R = 430 + (this.lv('nastro') > 0 ? 130 : 0); return this.s.hooks.some((k) => Math.hypot(k.x - this.x, k.y - (this.y - 44)) < R && (sign(k.x - this.x) === this.facing || Math.abs(k.x - this.x) < 60) && k.y < this.y); }
  gainCrown(v: number) { if (this.totalT > 0) return; const was = this.crown; this.crown = clamp(this.crown + v * (1 + lvl('corona') * 0.08 + [0, 0.35, 0.7][trib(11)] + this.boon('corona') * 0.3), 0, 1); if (was < 1 && this.crown >= 1) { sfx('chime'); bus.emit('crown'); } }
  dealt(d: number) { this.gainCrown(d / 620); this.serieT = 2.8; if (this.serieGap > 0) return; this.serieGap = 0.045; this.serie++; this.serieMax = this.stats.serie = Math.max(this.serieMax, this.serie); save.tot.serie = Math.max(save.tot.serie, this.serie); if (this.boon('fulmine') && ++this.hitN % (this.boon('fulmine') > 1 ? 6 : 10) === 0) { const t = this.s.nearest(this.x, this.y - 40, 420); if (t) this.s.lampo(t.x, 22 * this.powMul); } if (this.serie % 15 === 0) { this.gainCrown(0.07); save.sparks += 5; this.s.sparksGot += 5; sfx('serie'); bus.emit('serie', this.serie); } }
  /** Schivata perfetta: il colpo passa attraverso l'ombra, il mondo rallenta e il prossimo fendente pesa quasi il doppio. */
  private perfect() { const s = this.s; this.perfT = 0.7; this.reflexT = 1.6; s.penT = trib(9) > 1 ? 1 : 0.5; this.stats.perf++; save.tot.perf++; this.inv = Math.max(this.inv, 0.45); this.gainCrown(0.1); this.ember(1); this.m.dodgeCd = Math.min(this.m.dodgeCd, 0.12); s.boss?.crackAdd(12); s.fx.ring(this.x, this.y - 44, 150, this.skin.glow, 0.4, 14); s.fx.burst(this.x, this.y - 44, { n: 18, tex: 'streak', col: [this.skin.glow, this.skin.hem], sp: [120, 420], s0: 0.7, stretch: true, life: [0.25, 0.5] }); s.fx.text(this.x, this.y - 112, 'perfetto', this.skin.glow, 1.25); sfx('penombra'); vibrate([12, 30, 12]); bus.emit('perfect'); }

  hurt(dmg: number, dir: number, pit = false, soft = false): boolean {
    if (!pit && !soft && this.alive && this.s.state === 'play' && this.perfT <= 0 && this.m.dodge > HERO.dodgeT - (trib(9) ? 0.24 : 0.19)) this.perfect();
    if (!this.alive || this.s.state !== 'play') return false; if (!pit && (this.inv > 0 || this.m.dodge > 0 || this.god)) return false;
    dmg = Math.round(dmg * FOE_DMG[save.settings.diff] * (1 - lvl('difesa') * 0.03) * (this.totalT > 0 ? 0.5 : 1) * [1, 0.88, 0.78][trib(0)] * Math.max(0.4, 1 - this.boon('guscio') * 0.15)); if (!this.god) this.hp -= dmg; this.hits++; this.stats.hits++; this.disc.recall(); this.serie = 0; this.serieT = 0; this.reflexT = 0; this.inv = 1.05; this.hurtT = 0.26; this.atk = 0; this.charge = 0; this.beamT = 0; this.zipT = 0; this.plunge = false;
    if (!pit) { this.b.vx = dir * 330; this.b.vy = -270; } this.rig.flash = 0.09; this.s.hitstop = 0.07; this.s.fx.shake(9); this.s.fx.flash('#ff3355', 0.2); this.s.fx.hit(this.x, this.y - 44, dir, '#ff5f7a', true); this.s.fx.text(this.x, this.y - 104, '-' + dmg, '#ff8a9a'); sfx('hurt'); vibrate(45); bus.emit('hurt');
    if (this.hp <= 0 && trib(4) && !this.saved) { this.saved = true; this.hp = Math.round(this.maxHp * (trib(4) > 1 ? 0.5 : 0.2)); this.inv = 2; this.s.fx.explode(this.x, this.y - 44, 130, '#ff6a50'); this.s.fx.burst(this.x, this.y - 44, { n: 22, tex: 'paper', col: ['#fbf3e2', '#ff6a50'], add: false, sp: [140, 460], s0: 0.45, vr: 9, life: [0.6, 1.1] }); this.s.fx.text(this.x, this.y - 120, 'pagina di scorta', '#ff9d8a', 1.2); sfx('paper'); return true; }
    if (this.hp <= 0) { this.hp = 0; this.die(); } return true;
  }
  heal(v: number) { const n = Math.min(this.maxHp, this.hp + v) - this.hp; this.hp += n; if (n >= 1) this.s.fx.text(this.x, this.y - 104, '+' + Math.round(n), '#9ff0b0'); }
  die() { this.alive = false; this.rig.root.setVisible(false); this.cape.g.clear(); const s = this.s; s.fx.explode(this.x, this.y - 44, 150, this.skin.hem); s.fx.burst(this.x, this.y - 50, { n: 26, tex: 'shard', col: [this.skin.mask, this.skin.armor], add: false, sp: [160, 520], g: 1000, s0: 0.5, s1: 0.2, vr: 12, life: [0.6, 1.2], drag: 1 }); sfx('die'); vibrate([60, 40, 120]); s.heroDied(); }

  update(dt: number) {
    if (!this.alive) return; const s = this.s, b = this.b, play = s.state === 'play'; this.t += dt;
    for (const k of ['inv', 'hurtT', 'castT', 'shieldT', 'strT', 'comboT', 'lastCastT', 'eyeT', 'land', 'stealFree', 'markT', 'perfT', 'reflexT', 'serieT', 'serieGap'] as const) this[k] = Math.max(0, this[k] - dt);
    if (this.serieT <= 0) this.serie = 0;
    this.nose = Math.max(0, this.nose - dt); if (this.rest > 0 && (this.rest -= dt) <= 0) this.ready(); const cdk = this.totalT > 0 ? 6 : 1 + this.boon('poteri') * 0.33; for (const k in this.cds) this.cds[k] = Math.max(0, this.cds[k] - dt * cdk);
    if (this.totalT > 0) this.en = this.maxEn; else if (this.en < this.maxEn && play) { const was = Math.floor(this.en); this.en = Math.min(this.maxEn, this.en + dt * (this.en < 1 ? 0.14 : 0.07) * (1 + lvl('energia') * 0.06)); if (Math.floor(this.en) > was) { sfx('brace'); bus.emit('ember', Math.floor(this.en)); } }
    if (this.totalT > 0) { this.totalT -= dt; if (this.lv('totale') > 1) this.hp = Math.min(this.maxHp, this.hp + dt * 5); if (Math.random() < 0.5) s.fx.burst(this.x, this.y - 45, { n: 1, tex: 'streak', col: POWERS[(Math.random() * 11) | 0].color, r: 34, ang: -1.57, spread: 0.3, sp: [120, 320], s0: 0.6, stretch: true }); if (this.totalT <= 0) this.eyeT = 0; }
    const stun = this.hurtT > 0;
    const i: MoveInput = { x: 0, jump: false, jumpHeld: false, dodge: false, down: false };
    if (play && !stun) { i.x = input.x(); i.jump = input.take('jump'); i.jumpHeld = input.held('jump'); i.down = input.held('down'); i.dodge = input.take('dodge'); } else if (this.script) { i.x = this.script.x; }
    const busy = this.beamT > 0 || this.zipT > 0;
    if (play && !stun) this.combat(dt, i.down);
    if (this.atk && (i.dodge || (i.jump && this.atkT > 0.1))) this.atk = 0;
    // movimento
    const g0 = b.grounded;
    if (this.zipT > 0) this.zipStep(dt);
    else if (stun) { b.vy += HERO.g * s.phys.gravity * dt; b.vx = approach(b.vx, 0, 600 * dt); s.phys.move(b, dt); }
    else {
      if (this.beamT > 0) { if (!b.grounded) { b.vy = -HERO.g * s.phys.gravity * dt + (input.held('jump') ? -70 : -12); } i.jump = false; i.dodge = false; }
      const mul = this.atk && b.grounded ? (this.move === 'reciso' ? 1 : 0.34) : this.beamT > 0 ? 0.45 : this.charge > 0.3 ? 0.7 : this.script ? 0.5 : 1;
      stepHero(s.phys, b, this.m, i, dt, mul, busy);
      if (this.plunge) { b.vy = 1120; b.vx *= 0.9; }
    }
    if (this.m.jumped) { sfx(this.m.jumped === 1 ? 'jump' : 'jump2'); if (this.m.jumped === 1) this.nose = 0.17; if (this.m.jumped === 3 && trib(5) > 1) s.area(b.x, b.y + 20, 90, 14 * this.powMul, true); this.squashIn(1.16); if (s.tutorial) bus.emit('did', this.m.jumped === 1 ? 'jump' : 'double'); if (this.m.jumped === 1) s.fx.dust(b.x, b.y, 6); else { this.flip = 1; s.fx.ring(b.x, b.y - 12, 44, this.skin.hem, 0.28, 7); s.fx.burst(b.x, b.y - 8, { n: 10, col: [this.skin.hem, this.skin.glow], ang: 1.57, spread: 1.3, sp: [120, 380], s0: 0.42 }); } }
    if (this.m.dodged) { sfx('dodge'); s.fx.dust(b.x, b.y, 6, -this.facing); this.disc.recall(); this.dashHit.clear(); this.ghosts = 0; this.squashIn(0.84); if (has('scatto2') && ++this.dashN % 2) this.m.dodgeCd = 0.06 + HERO.dodgeT; else if (this.boon('fretta')) this.m.dodgeCd *= 0.55; if (s.tutorial) bus.emit('did', 'dodge'); }
    if (this.m.dodgeCd < -0.5) this.dashN = 0;
    if (this.m.dodge > 0) { const u = 1 - this.m.dodge / HERO.dodgeT; if (u * 4 > this.ghosts) { this.ghosts++; this.afterimage(); } s.fx.burst(b.x - this.facing * 12, b.y - rand(14, 78), { n: 1, tex: 'streak', col: [this.skin.hem, this.skin.glow], ang: this.facing > 0 ? 3.14 : 0, spread: 0.1, sp: [60, 260], s0: 0.8, s1: 0.1, life: [0.14, 0.26], stretch: true }); this.inv = Math.max(this.inv, 0.06); if (trib(6)) for (const t of s.targets()) if (!t.dead && !this.dashHit.has(t) && Math.abs(t.x - b.x) < t.w / 2 + 34 && b.y > t.y - t.h && b.y - 80 < t.y) { this.dashHit.add(t); t.hurt([0, 10, 20][trib(6)] * this.powMul, { dir: this.facing, kb: 60, src: 'potere', pierce: true }); s.fx.hit(t.x, b.y - 44, this.facing, '#ffe9b0'); sfx('hit'); } }
    if (b.grounded && !g0) { if (this.plunge) this.plungeLand(); else if (this.m.landed > 300) { this.land = 0.12; sfx('land'); s.fx.dust(b.x, b.y, this.m.landed > 700 ? 9 : 4); } this.flip = 0; }
    if (s.tutorial && play && Math.abs(b.vx) > 200) bus.emit('did', 'move');
    b.x = clamp(b.x, s.bounds.l + 18, s.bounds.r - 18);
    if (b.grounded && !b.plat && Math.abs(b.vx) < 320 && play) { const tx = Math.floor(b.x / TILE), ty = Math.floor((b.y + 4) / TILE); if (s.phys.solid(tx - 1, ty) && s.phys.solid(tx + 1, ty) && s.phys.at(tx, ty - 1) !== 6 && s.phys.at(tx - 1, ty - 1) !== 6 && s.phys.at(tx + 1, ty - 1) !== 6) this.safe = { x: b.x, y: b.y }; }
    if (play && b.y > 14 * TILE + 90) { this.respawn(); }
    if (play && s.phys.spikeHit(b) && this.inv <= 0) { if (this.hurt(14, -this.facing)) { b.vy = -640; } }
    this.effects(dt); this.animate(dt); this.disc.update(dt);
  }
  private squashIn(k: number) { this.rig.squash = k; }
  /** Sagome che restano indietro durante lo scatto: tre, nette, poi svaniscono. */
  private afterimage() { const s = this.s; if (poor()) return; const R = this.rig.root, sx = R.scaleX, sy = R.scaleY, c = s.add.container(R.x, R.y).setScale(sx, sy).setDepth(38).setAlpha(0.55), col = hex(this.ghosts % 2 ? this.skin.hem : this.skin.glow); for (const im of this.rig.images) { if (im.blendMode === 1) continue; c.add(s.add.image(im.x, im.y, im.texture.key).setOrigin(im.originX, im.originY).setRotation(im.rotation).setScale(im.scaleX, im.scaleY).setTintFill(col)); } s.tweens.add({ targets: c, alpha: 0, duration: 230, onComplete: () => c.destroy() }); }
  respawn() { this.inv = 0; const wasGod = this.god; this.hurt(15, 0, true); this.god = wasGod; if (!this.alive) return; this.b.x = this.safe.x; this.b.y = this.safe.y - 2; this.b.vx = this.b.vy = 0; this.inv = 1.4; this.cape.init = false; this.plunge = false; this.s.fx.ring(this.x, this.y - 40, 90, this.skin.glow); }

  slowFix() { this.s.slowT = 0; this.totalT = 0; this.strT = 0; this.b.vy = Math.max(0, this.b.vy); }
  /** Ridisegna il re con la nuova fiamma nella corona. */
  reskin() { const old = this.rig, def = heroDef(this.skin.id, POWERS.map((p) => (save.powers.includes(p.id) ? p.color : '')), '-' + save.powers.length); this.rig = new Rig(this.s, def); this.rig.root.setDepth(40); this.rig.scale = old.scale; for (const [k, b] of old.bones) { const n = this.rig.bones.get(k)!; n.r = b.r; n.x = b.x; n.y = b.y; n.s = b.s; } this.rig.tintOnly('eye', this.eyeCol); this.rig.tintOnly('core', this.eyeCol); old.destroy(); }

  /* ── combattimento ── */
  private combat(dt: number, down: boolean) {
    const b = this.b, s = this.s, tap = input.take('attack'), hold = input.held('attack'); if (tap) this.atkBuf = 0.28; this.atkBuf -= dt; if (this.atkBuf > 0 && this.canJudge()) { this.atkBuf = 0; this.charge = 0; this.atk = 0; this.plunge = false; s.sentence(); return; }
    if (hold && !this.atk && this.beamT <= 0 && !this.plunge) { const was = this.charge; this.charge += dt; if (was < 0.38 && this.charge >= 0.38) { sfx('chime'); vibrate(8); s.fx.ring(this.disc.x, this.disc.y, 46, this.skin.glow, 0.25, 7); } if (this.charge > 0.2 && Math.random() < 0.5) s.fx.burst(this.disc.x + rand(-50, 50), this.disc.y + rand(-50, 50), { n: 1, col: this.skin.glow, sp: [0, 20], s0: 0.4, life: [0.2, 0.3], to: () => this.disc }); }
    else if (!hold) { if (this.charge >= 0.38) { this.disc.throw(); if (s.tutorial) bus.emit('did', 'charge'); } this.charge = 0; }
    if (this.atkBuf > 0 && this.rest <= 0 && this.beamT <= 0 && this.zipT <= 0 && this.castT <= 0.08 && !this.plunge) {
      if (!b.grounded && down) { this.plunge = true; this.atk = 0; this.atkBuf = 0; sfx('swing3'); if (s.tutorial) bus.emit('did', 'plunge'); }
      else if (!this.atk || this.atkT > MOVES[this.move].next) this.swing();
    }
    if (this.atk) {
      this.atkT += dt; const M = MOVES[this.move]; if (this.move === 'sole' && this.atkT < M.a0 && has('gravita')) for (const t of s.targets()) if (!t.isBoss && !t.dead && Math.abs(t.x - this.x) < 250 && Math.abs(t.y - this.y) < 130) t.pull?.(this.x + this.facing * 84, this.y, dt * 9); if (this.move === 'sole' && this.atkT >= M.a0 && this.atkT - dt < M.a0) this.disc.crash();
      if (this.atkT >= M.a0 && this.atkT < M.a1) this.strike(); if (this.closing && this.atkT >= M.next) { if (this.atkT - dt < M.next) { this.rest = REST; this.combo = 0; this.comboT = 0; } } if (this.atkT > M.dur) this.atk = 0;
    }
    if (input.take('crown')) { if (this.crown >= 1 && this.totalT <= 0) { this.crown = 0; crownBurst(s, this); } else if (this.totalT <= 0) sfx('deny'); }
    for (let k = 0; k < 4; k++) if (input.take(('p' + k) as 'p0')) this.cast(k);
  }
  /** Il Disco torna in mano: un lampo discreto dice che la serie può ricominciare. */
  private ready() { this.rest = 0; const d = this.disc; this.s.fx.ring(d.x, d.y, 30, this.skin.glow, 0.2, 5); }
  /** Sceglie il gesto giusto dal contesto: chi gioca preme sempre lo stesso tasto. */
  private swing() {
    const b = this.b, ax = input.x(); this.disc.recall(); this.atkT = 0; this.atkBuf = 0; this.atkHit.clear(); this.lit = false; this.charge = 0; if (ax && this.m.dodge <= 0) this.m.facing = sign(ax); const gap = this.assist(!ax);
    if (this.m.dodge > 0 && has('reciso')) { this.move = 'reciso'; this.atk = 1; this.combo = 1; this.comboT = 0.62; }
    else if (!b.grounded && this.nose > 0 && has('alba')) { this.move = 'alba'; this.atk = 1; this.nose = 0; this.combo = 1; this.comboT = 0.7; if (!input.held('down')) b.vy = Math.min(b.vy, -560); }
    else { const n = b.grounded ? (has('sole') ? 4 : 3) : 3; this.combo = this.comboT > 0 ? (this.combo % n) + 1 : 1; this.atk = this.combo; this.comboT = 0.8; this.move = b.grounded ? ['uno', 'due', 'tre', 'sole'][this.atk - 1] : this.atk === 3 ? 'picchiata' : 'aria'; }
    const M = MOVES[this.move]; if (this.m.dodge > 0 && this.move !== 'reciso') this.m.dodge = 0; if (b.grounded && M.lunge) b.vx = this.facing * M.lunge * (gap > 70 && gap < 200 ? 1.9 : gap < 30 ? 0.35 : 1); else if (!b.grounded && this.move !== 'alba') b.vy = Math.min(b.vy, this.move === 'picchiata' ? -60 : 20);
    sfx({ uno: 'gesto1', due: 'gesto2', tre: 'gesto3', aria: 'gesto2', reciso: 'gesto3' }[this.move] ?? 'swing3'); this.disc.gesture(this.move); if (this.s.tutorial) bus.emit('did', 'attack');
  }
  /** Un nemico è caduto: doni dei prigionieri e favori dell'Arena. */
  slain(x: number, y: number) { const v = [0, 2, 4][trib(7)] + this.boon('sangue') * 3; if (v && this.alive) { this.hp = Math.min(this.maxHp, this.hp + v); } if (this.boon('scoppio')) { const s = this.s; s.later(0.06, () => { s.fx.explode(x, y, 90, this.skin.hem); s.area(x, y, 100, 14 * this.power, true); }); } }
  /** Vero se è l'ultimo colpo della serie: prima del Sole Nero lo è il terzo. */
  get closing() { return this.move === 'sole' || this.move === 'picchiata' || (this.move === 'tre' && !has('sole')); }
  /** L'ombra ripete il colpo finale, un attimo dopo e a metà forza. */
  echo(x: number) { if (!this.alive || this.s.state !== 'play') return; const s = this.s, y = s.floorAt(x, this.y - 40); s.fx.ring(x, y - 30, 120, '#8f6bff', 0.3, 12); s.fx.burst(x, y - 30, { n: 14, tex: 'smoke', col: ['#2c1650', '#5a3a9a'], add: false, sp: [60, 240], s0: 0.6, s1: 1.3, life: [0.3, 0.5] }); sfx('gesto3'); s.area(x, y - 40, 96, 12 * this.dmgMul, true); }
  /** Aiuto alla mira: senza direzione premuta il re si volta verso il nemico più vicino; restituisce la distanza dal bersaglio davanti. */
  private assist(turn: boolean) { let front = 1e4, back = 1e4; for (const t of this.s.targets()) { if (t.dead || Math.abs(t.y - t.h / 2 - (this.y - 42)) > 100) continue; const d = Math.abs(t.x - this.x) - t.w / 2; if (sign(t.x - this.x) === this.facing) front = Math.min(front, d); else back = Math.min(back, d); } if (turn && back < 130 && front > 170) { this.m.facing = -this.facing; front = back; } return front; }
  /** La Sentenza è possibile quando il custode ha la guardia spezzata e il re gli è vicino. */
  canJudge() { const b = this.s.boss; return !!b && b.broken && !b.dead && this.s.state === 'play' && Math.abs(b.x - this.x) < b.w / 2 + 130 && Math.abs(b.y - this.y) < 170; }
  private lit = false;
  private strike() {
    const s = this.s, M = MOVES[this.move], end = this.closing, big = !!M.big || end, k = this.strT > 0 ? 1.2 : 1, W = M.w * k, H = M.h * k, x0 = this.x + this.facing * M.ox - W / 2, y0 = this.y + M.oy - H / 2, air = !this.b.grounded;
    for (const t of s.targets()) {
      if (t.dead || this.atkHit.has(t) || t.x + t.w / 2 < x0 || t.x - t.w / 2 > x0 + W || t.y < y0 || t.y - t.h > y0 + H) continue; this.atkHit.add(t);
      const rx = this.reflexT > 0, d = t.hurt((M.dmg + (this.move === 'tre' && end ? 7 : 0)) * this.dmgMul * (rx ? 1.8 : 1) * (end ? [1, 1.3, 1.6][trib(2)] : 1), { dir: this.move === 'aria' ? sign(t.x - this.x) || this.facing : this.facing, kb: end && this.move === 'tre' ? 400 : M.kb, up: M.up, src: 'mischia', big }); const hx = clamp(this.x + this.facing * 58, t.x - t.w / 2, t.x + t.w / 2), hy = clamp(this.y - 48, t.y - t.h + 8, t.y - 8);
      if (d > 0) { if (rx) { this.reflexT = 0; s.boss && t.isBoss && s.boss.crackAdd(8); s.fx.impact(hx, hy, this.skin.glow, 0.1); sfx('riflesso'); s.hitstop = 0.11; } if (t.dead) { if (end) this.stats.fin++; if (air) this.stats.air++; } if (end) mark(s, this, t); s.fx.hit(hx, hy, this.facing, this.skin.glow, big || rx); s.hitstop = Math.max(s.hitstop, M.stop); s.fx.shake(big ? 7 : 3); sfx(big ? 'crit' : ['colpo1', 'colpo2', 'colpo3'][(this.atk - 1) % 3]); vibrate(big ? 22 : 9); if (this.lit) this.ember(0.04); else { this.lit = true; this.ember(end ? (this.move === 'tre' ? 0.6 : 0.48) : { tre: 0.18, alba: 0.22, reciso: 0.28 }[this.move] ?? 0.14); } if (air) { this.b.vy = Math.min(this.b.vy, this.move === 'alba' ? -520 : -170); this.m.airDodge = true; } if (this.totalT > 0) s.sunStrike(t.x, t.y); } else { this.b.vx = -this.facing * 260; }
    }
    for (const p of s.shots) if (!p.hero && !p.o.hard && !p.o.big && p.x > x0 && p.x < x0 + W && p.y > y0 && p.y < y0 + H) { if (p.o.boom) { p.vx = this.facing * 620; p.vy = -120; p.o = { ...p.o, hero: true, dmg: 24 * this.power }; p.hit.clear(); sfx('clang'); } else { p.kill(); sfx('hit'); this.gainCrown(0.01); } }
    s.smash(x0, y0, W, H, this.strT > 0);
  }
  private plungeLand() { this.plunge = false; const s = this.s; s.fx.dust(this.x, this.y, 12); s.fx.ring(this.x, this.y - 6, 96, this.skin.hem, 0.3); s.fx.shake(7); sfx('slam'); s.area(this.x, this.y - 20, 92, 16 * this.dmgMul, true, true); if (s.targets().some((t) => !t.dead && Math.hypot(t.x - this.x, t.y - this.y) < 92 + t.w / 2)) this.ember(0.25); this.land = 0.16; this.b.vy = 0; if (has('cratere')) for (const d of [-1, 1]) s.addZone(s.zone(this.x + d * 50, this.y, { style: 'onda', vx: d * 460, life: 0.6, w: 46, h: 56, dmg: 13 * this.dmgMul, hero: true, col: this.skin.hem })); s.smash(this.x - 60, this.y - 30, 120, 50, false); }

  cast(slot: number) {
    const id = save.loadout[slot]; if (!id || this.beamT > 0 || this.zipT > 0) { if (!id) sfx('deny'); return; }
    const p = powerById(id), cost = this.cost(id); if (id === 'orbita' && this.orbs.length) { castPower(this.s, this, id, true); return; }
    const free = this.stealFree > 0 && id === 'falcata'; if (!free && (this.cds[id] ?? 0) > 0) { bus.emit('nope', slot); return; } if (this.en < cost - 0.001) { bus.emit('spenta', cost); bus.emit('nope', slot); sfx('deny'); return; }
    this.en = Math.max(0, this.en - cost); this.stats.cast++; this.cds[id] = p.cd; this.atk = 0; this.charge = 0; this.plunge = false; const ax = input.x(); if (ax) this.m.facing = sign(ax); sfx(id); vibrate(18); this.eyeT = 0.8; this.eyeTmp = hex(p.eye);
    this.s.callShade(POWERS.findIndex((q) => q.id === id), p.color); castPower(this.s, this, id, false); if (this.s.tutorial) bus.emit('did', id);
    const c = this.lastCastT > 0 && this.lastCast !== id ? comboOf(this.lastCast, id) : undefined; if (c) { castCombo(this.s, this, c); this.lastCast = ''; this.lastCastT = 0; } else { this.lastCast = id; this.lastCastT = COMBO_WINDOW; }
  }
  private zipStep(dt: number) {
    const b = this.b, z = this.zip; this.zipT -= dt; if (z.tg && !z.tg.dead) { z.x = z.tg.x; z.y = z.tg.y - z.tg.h * 0.4; } const dx = z.x - b.x, dy = z.y - (b.y - 44), d = Math.hypot(dx, dy) || 1, sp = 1050; b.vx = (dx / d) * sp; b.vy = (dy / d) * sp; this.s.phys.move(b, dt); this.inv = Math.max(this.inv, 0.12);
    const h = this.rig.at('armF2', 0, 18), g = this.s.fx.gA, sg = this.s.fx.gN; for (const [gg, w, c, a] of [[sg, 6, 0xff5fae, 1], [g, 2, 0xffffff, 0.9]] as const) { gg.lineStyle(w, c, a); gg.beginPath(); gg.moveTo(h.x, h.y); for (let i = 1; i <= 10; i++) { const u = i / 10, o = Math.sin(u * 9 + this.t * 30) * 7 * (1 - u) * u * 4; gg.lineTo(h.x + (z.x - h.x) * u - (dy / d) * o, h.y + (z.y - h.y) * u + (dx / d) * o); } gg.strokePath(); }
    if (d < 40 || b.wall || this.zipT <= 0) { this.zipT = 0; this.m.jumps = 0; this.m.airDodge = true; if (z.tg && d < 90) { z.tg.hurt(16 * this.powMul, { dir: sign(dx), kb: 60, src: 'potere', stun: this.lv('nastro') > 1 ? 1.2 : 0.4, pierce: true }); this.s.fx.hit(z.x, z.y, sign(dx), '#ff5fae', true); this.s.hitstop = 0.06; b.vx = -sign(dx) * 90; b.vy = -420; } else { b.vx = sign(dx) * HERO.speed * 1.25; b.vy = -640; } }
  }
  private effects(dt: number) {
    const s = this.s, g = s.fx.gA, cx = this.x, cy = this.y - 42;
    if (this.shieldT > 0) {
      const k = Math.min(1, this.shieldT * 3), R = 76, pu = Math.sin(this.t * 7) * 2, f = this.facing; s.fx.put('cupola', cx, cy, '#ff8a5c', R + 8 + pu, { a: 0.8 * k, rot: this.t * 0.25 }); s.fx.put('falce', cx, cy, '#ff9a5c', R + 5 + pu, { a: 0.4 * k, rot: this.t * 2.4 });
      // la porta: un arco con doghe di luce davanti al re
      const X = cx + f * 46, P = (o: number, y: number) => ({ x: X + o * f, y: cy + y }); s.fx.gN.fillStyle(0x7a2a2c, 0.62 * k).fillPoints([P(-14, 46), P(-14, -30), P(-6, -50), P(6, -56), P(18, -50), P(24, -30), P(24, 46)] as never, true); s.fx.gN.lineStyle(7, 0x160d22, 0.9 * k).strokePoints([P(-14, 46), P(-14, -30), P(-6, -50), P(6, -56), P(18, -50), P(24, -30), P(24, 46)] as never, true); s.fx.gN.lineStyle(3.4, 0xffb27a, k).strokePoints([P(-14, 46), P(-14, -30), P(-6, -50), P(6, -56), P(18, -50), P(24, -30), P(24, 46)] as never, true); g.lineStyle(2, 0xffc090, 0.7 * k); for (const o of [-1, 12]) g.lineBetween(P(o, 46).x, P(o, 46).y, P(o, -46).x, P(o, -46).y); for (const y of [-18, 18]) g.lineBetween(P(-14, y).x, P(0, y).y, P(24, y).x, P(0, y).y);
      for (const t of s.targets()) if (!t.dead && Math.hypot(t.x - cx, t.y - t.h / 2 - cy) < R + t.w * 0.4) { if (!this.atkHit.has(t) || Math.random() < dt * 3) { this.atkHit.add(t); t.hurt(6 * this.power, { dir: sign(t.x - cx), kb: 520, up: -160, src: 'potere', pierce: true }); s.fx.hit(cx + sign(t.x - cx) * R, cy, sign(t.x - cx), '#ff8a5c'); } }
    }
    if (this.orbs.length) {
      this.orbT -= dt; const n = this.orbs.length, dead = this.orbT <= 0; this.orbs.forEach((o, i) => { o.a += dt * 4.4; const R = 74 + Math.sin(this.t * 3 + i) * 6, x = cx + Math.cos(o.a) * R, y = cy + Math.sin(o.a) * R * 0.62; const back = Math.sin(o.a) < 0; s.fx.put('moon', x, y, '#ffffff', back ? 15 : 19, { add: false, low: back, rot: o.a * 0.6 }); if (Math.random() < 0.5) s.fx.burst(x, y, { n: 1, tex: 'dot', col: ['#ffe9b0', '#ff9a6a'], sp: [0, 14], s0: 0.34, life: [0.24, 0.4], a: 0.8 }); for (const t of s.targets()) { if (t.dead || Math.abs(t.x - x) > t.w / 2 + 15 || y < t.y - t.h - 15 || y > t.y + 15) continue; if ((o.hit.get(t) ?? 0) < this.t) { o.hit.set(t, this.t + 0.5); if (t.hurt(9 * this.powMul, { dir: sign(t.x - cx), kb: 90, src: 'potere', pierce: true }) > 0) { s.fx.hit(x, y, sign(t.x - cx), '#ffe9b0'); sfx('hit'); } } } for (const p of s.shots) if (!p.hero && !p.o.hard && !p.o.big && Math.hypot(p.x - x, p.y - y) < 24) p.kill(); }); s.fx.put('urto', cx, cy, '#ffe9b0', 82, { sy: 0.62, a: 0.28, low: true }); if (dead) this.orbs = []; void n;
    }
    if (this.strT > 0 && Math.random() < 0.6) s.fx.burst(cx, this.y - 8, { n: 1, tex: 'shard', col: ['#ffb03a', '#a5502f'], add: false, r: 26, ang: -1.57, spread: 0.4, sp: [70, 210], s0: 0.22, vr: 6, life: [0.3, 0.6] });
    if (this.beamT > 0) { this.beamT -= dt; const h = { x: this.x + this.facing * 26, y: this.y - 52 }; s.fx.put('corona', h.x, h.y, '#8ff5ff', 44 + Math.sin(this.t * 40) * 5, { rot: this.t * 6, sx: 0.7 }); s.fx.put('lampo', h.x, h.y, '#ffffff', 40, { rot: this.t * 9, a: 0.8 }); s.fx.shake(2.4); }
    if (this.inv > 0 && this.m.dodge <= 0 && this.totalT <= 0 && this.s.state === 'play') this.rig.root.setAlpha(Math.sin(this.t * 40) > 0 ? 1 : 0.5); else this.rig.root.setAlpha(1);
    const ec = this.totalT > 0 ? POWERS[((this.t * 12) | 0) % 12].color : null; const col = ec ? hex(ec) : this.eyeT > 0 ? this.eyeTmp : this.eyeCol; this.rig.tints.set(this.rig.img('eye')!, col); this.rig.tints.set(this.rig.img('core')!, col); if (this.rig.flash <= 0) { this.rig.img('eye')!.setTint(col); this.rig.img('core')!.setTint(col); }
    this.rig.alpha('core', 0.35 + 0.15 * Math.sin(this.t * 3) + (this.crown >= 1 || this.totalT > 0 ? 0.35 : 0) + (this.eyeT > 0 ? 0.4 : 0));
  }
  animate(dt: number) {
    const r = this.rig, b = this.b, f = this.facing, v = Math.abs(b.vx), t = this.t; this.ph += dt * clamp(v / 285, 0.3, 1.6) * 13.5; const was = Math.sin(this.ph - dt * 14); if (b.grounded && v > 150 && was * Math.sin(this.ph) < 0) { sfx('step'); }
    r.set('halo', 0, 0, Math.sin(t * 1.7) * 1.5, 1 + (this.crown >= 1 ? 0.07 + Math.sin(t * 6) * 0.03 : 0) + (this.totalT > 0 ? 0.3 : 0)); const hb = r.bones.get('halo')!; hb.tr = hb.r = hb.r + dt * (this.totalT > 0 ? 5 : this.crown >= 1 ? 1.3 : 0.12); r.set('collar', 0); r.set('pauldron', 0);
    r.set('tabard', clamp(-b.vx * f * 0.0016, -0.55, 0.2) + Math.sin(t * 5) * 0.03 + (b.grounded ? 0 : clamp(b.vy * 0.0006, -0.5, 0.5)));
    let sq = this.land > 0 ? 0.88 : !b.grounded ? clamp(1 + Math.abs(b.vy) * 0.00008, 1, 1.07) : 1;
    const S = (a: Record<string, number>, k = 26) => { r.k = k; for (const n in a) r.set(n, a[n]); };
    if (this.pose) this.special(this.pose);
    else if (this.hurtT > 0) { r.set('hips', -0.3); S({ torso: -0.35, head: -0.3, armN1: -1.2, armN2: -0.5, armF1: -1.5, armF2: -0.4, legN1: -0.3, legN2: 0.4, legF1: -0.7, legF2: 0.6 }); }
    else if (this.zipT > 0) { r.set('hips', 0.3); S({ torso: 0.35, head: -0.4, armF1: -2, armF2: -0.1, armN1: 0.9, armN2: -0.3, legN1: 0.7, legN2: 0.3, legF1: 0.3, legF2: 0.7 }); }
    else if (this.plunge) { r.set('hips', 0); S({ torso: 0.45, head: -0.1, armN1: -0.5, armN2: 0, armF1: -0.7, armF2: 0, legN1: 0.5, legN2: 1.2, legF1: -0.9, legF2: 1.6 }, 34); sq = 1.1; }
    else if (this.m.dodge > 0) { r.set('hips', 0.55, 0, 9); S({ torso: 0.5, head: -0.55, armN1: 1.3, armN2: -0.3, armF1: 0.9, armF2: -0.4, legN1: 0.75, legN2: 0.3, legF1: -0.6, legF2: 1.2 }, 34); }
    else if (this.beamT > 0 || (this.castT > 0 && this.castPose === 'lance')) { r.set('hips', 0, -3, 4); S({ torso: -0.08, head: 0.02, armF1: -1.5, armF2: -0.05, armN1: -1.35, armN2: -0.35, legN1: 0.5, legN2: 0.15, legF1: -0.5, legF2: 0.45 }); }
    else if (this.castT > 0) this.special(this.castPose);
    else if (this.atk) this.attackPose();
    else if (!b.grounded) { if (this.flip > 0) { this.flip -= dt * 3.1; airborne(r, b.vy); const hh = r.bones.get('hips')!; hh.r = hh.tr = clamp(1 - this.flip, 0, 1) * Math.PI * 2; if (this.flip <= 0) hh.r = hh.tr = 0; } else airborne(r, b.vy, clamp(b.vx * f * 0.0003, -0.1, 0.12)); }
    else { r.set('hips', 0); locomotion(r, this.ph, v < 25 ? 0 : clamp(v / 285, 0.35, 1), t); if (this.charge > 0.15) { r.set('armF1', -1.5); r.set('armF2', -0.15); r.set('armN1', 0.9); r.set('armN2', -1.4); r.set('torso', -0.08); } }
    r.squash = damp(r.squash, sq, 22, dt); r.update(dt, b.x, b.y + 1, f);
    const c = this.cape.g; c.clear(); const p = r.at('torso', -9, -31); this.cape.update(dt, p.x, p.y, f, b.vx, b.grounded ? b.y : 1e5); if (r.root.alpha > 0.6 || Math.random() < 0.5) this.cape.draw(f, r.root.alpha);
  }
  /** Orvane resta quasi fermo: è il braccio a dare l'ordine, il Disco a eseguirlo. */
  private attackPose() {
    const r = this.rig, k = this.atkT, M = MOVES[this.move], S = (a: Record<string, number>, q: number) => { r.k = q; for (const n in a) r.set(n, a[n]); }, st = { legN1: 0.42, legN2: 0.12, legF1: -0.5, legF2: 0.4 }, w = k < M.a0 + 0.015;
    switch (this.move) {
      case 'uno': r.set('hips', 0, 3, 2); if (w) S({ torso: -0.16, head: 0.06, armF1: -2.5, armF2: -0.7, armN1: 0.4, armN2: -1.2, ...st }, 70); else S({ torso: 0.14, head: -0.08, armF1: -0.9, armF2: 0.05, armN1: 0.55, armN2: -1.3, ...st }, 34); break;
      case 'due': r.set('hips', 0, 4, 2); if (w) S({ torso: 0.2, head: -0.04, armN1: 0.2, armN2: -0.5, armF1: 0.5, armF2: -1.1, ...st }, 70); else S({ torso: -0.12, head: -0.1, armN1: -2.35, armN2: -0.12, armF1: 0.7, armF2: -1.2, ...st }, 34); break;
      case 'tre': r.set('hips', 0, 8, 4); if (w) S({ torso: -0.22, armN1: 0.5, armN2: -1.9, armF1: 0.6, armF2: -1.4, ...st }, 70); else S({ torso: 0.22, head: -0.2, armN1: -1.55, armN2: 0, armF1: 0.95, armF2: -0.7, legN1: 0.7, legN2: 0.15, legF1: -0.75, legF2: 0.6 }, 40); break;
      case 'sole': if (w) { r.set('hips', 0, -3, -3); S({ torso: -0.26, head: -0.24, armN1: -2.7, armN2: -0.15, armF1: -3, armF2: -0.1, legN1: 0.25, legN2: 0.1, legF1: -0.3, legF2: 0.2 }, 34); } else { r.set('hips', 0, 6, 9); S({ torso: 0.42, head: -0.3, armN1: -0.85, armN2: 0.05, armF1: -0.6, armF2: 0.05, legN1: 0.62, legN2: 0.55, legF1: -0.9, legF2: 0.95 }, 46); } break;
      case 'aria': r.set('hips', 0); S({ torso: Math.sin(k * 24) * 0.18, head: -0.1, armN1: -1.6 + k * 5, armN2: -0.1, armF1: 1.3 - k * 5, armF2: -0.1, legN1: 0.3, legN2: 0.7, legF1: -0.35, legF2: 1 }, 34); break;
      case 'picchiata': r.set('hips', 0.12); if (w) S({ torso: -0.4, armN1: -3, armN2: -0.2, armF1: -2.8, armF2: -0.2, legN1: 0.2, legN2: 1, legF1: -0.2, legF2: 1.2 }, 60); else S({ torso: 0.55, head: -0.3, armN1: -0.5, armN2: 0, armF1: -0.3, armF2: 0, legN1: 0.5, legN2: 0.9, legF1: -0.6, legF2: 1.3 }, 44); break;
      case 'alba': r.set('hips', -0.08); S({ torso: -0.24, head: -0.35, armN1: -2.95, armN2: 0, armF1: 0.6, armF2: -0.3, legN1: 0.35, legN2: 0.8, legF1: 0.15, legF2: 0.25 }, 50); break;
      default: r.set('hips', 0.42, 0, 8); S({ torso: 0.42, head: -0.5, armN1: -1.6, armN2: 0, armF1: 1.4, armF2: -0.1, legN1: 0.85, legN2: 0.2, legF1: -0.7, legF2: 1.1 }, 50);
    }
  }
  private special(p: string) {
    const r = this.rig, t = this.t, S = (a: Record<string, number>, k = 16) => { r.k = k; for (const n in a) r.set(n, a[n]); };
    if (p === 'raise') { r.set('hips', 0, 0, -2); S({ torso: -0.14, head: -0.2, armN1: 0.5, armN2: -0.5, armF1: -2.9, armF2: -0.05, legN1: 0.2, legN2: 0.05, legF1: -0.25, legF2: 0.1 }, 26); }
    else if (p === 'slam') { r.set('hips', 0, 4, 13); S({ torso: 0.6, head: -0.3, armN1: -0.7, armN2: 0, armF1: -0.9, armF2: 0, legN1: 0.55, legN2: 0.9, legF1: -1, legF2: 1.2 }, 36); }
    else if (p === 'punch') { r.set('hips', 0, 9, 4); S({ torso: 0.32, head: -0.25, armN1: -1.65, armN2: 0.05, armF1: 0.9, armF2: -1, legN1: 0.75, legN2: 0.15, legF1: -0.8, legF2: 0.7 }, 44); }
    else if (p === 'wind') { r.set('hips', 0, -5, 6); S({ torso: -0.35, head: 0.2, armN1: 1.3, armN2: -1.7, armF1: -1.2, armF2: -0.4, legN1: 0.4, legN2: 0.4, legF1: -0.6, legF2: 0.6 }, 30); }
    else if (p === 'spread') { r.set('hips', 0, 0, -8 + Math.sin(t * 4) * 2); S({ torso: -0.2, head: -0.25, armN1: 1.5, armN2: -0.3, armF1: -1.7, armF2: -0.2, legN1: 0.25, legN2: 0.3, legF1: -0.1, legF2: 0.45 }, 20); }
    else if (p === 'dash') { r.set('hips', 0.5, 0, 5); S({ torso: 0.5, head: -0.5, armN1: -1.7, armN2: 0, armF1: 1.2, armF2: -0.2, legN1: 0.8, legN2: 0.2, legF1: -0.7, legF2: 1.1 }, 50); }
    else if (p === 'grab') { r.set('hips', 0, 0, 0); S({ torso: 0.05, head: 0.08, armN1: 0.35, armN2: -0.6, armF1: -1.62, armF2: -0.04, legN1: 0.24, legN2: 0.06, legF1: -0.3, legF2: 0.12 }, 9); }
    else if (p === 'float') { r.set('hips', 0, 0, -34 + Math.sin(t * 3) * 3); S({ torso: -0.16, head: -0.24, armN1: 0.75, armN2: -0.35, armF1: -0.85, armF2: -0.3, legN1: 0.12, legN2: 0.22, legF1: 0, legF2: 0.4 }, 7); }
    else if (p === 'king') { r.set('hips', 0, 0, 0); S({ torso: -0.07, head: -0.12, armN1: 0.42, armN2: -1.15, armF1: -2.75, armF2: -0.25, legN1: 0.2, legN2: 0.02, legF1: -0.24, legF2: 0.06 }, 8); }
    else locomotion(r, 0, 0, t);
  }
}
