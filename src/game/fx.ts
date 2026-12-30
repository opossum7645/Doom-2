import Phaser from 'phaser';
import { clamp, easeOut, hex, lerp, mix as mixHex, pick, rand, TAU } from '../core/math';
import { canvas, glow } from '../art/paint';
import { ensureEffects, TIP } from '../art/effects';
import { step, parts } from '../core/quality';
import { save } from '../core/save';
import type { GameScene } from './scene';

type G2 = Phaser.GameObjects.Graphics;
interface P { im: Phaser.GameObjects.Image; on: boolean; add: boolean; x: number; y: number; vx: number; vy: number; g: number; drag: number; t: number; life: number; s0: number; s1: number; a: number; vr: number; stretch: boolean; tx?: () => { x: number; y: number } }
export interface Burst { n: number; tex?: string; col?: string | string[]; sp?: [number, number]; ang?: number; spread?: number; life?: [number, number]; s0?: number; s1?: number; g?: number; drag?: number; add?: boolean; vr?: number; stretch?: boolean; a?: number; r?: number; to?: () => { x: number; y: number } }
/** Forma grande dipinta: cresce, ruota e svanisce da sola. */
export interface Spr { t: number; r: number; r1?: number; sx?: number; sy?: number; rot?: number; rot1?: number; a?: number; add?: boolean; hold?: number; flipX?: boolean; flipY?: boolean; ease?: (k: number) => number; at?: () => { x: number; y: number }; low?: boolean }
interface S { im: Phaser.GameObjects.Image; on: boolean; t: number; o: Spr; x: number; y: number }
const FR = ['glow', 'dot', 'streak', 'smoke', 'shard', 'star', 'paper', 'ring', 'petal'];

/** Atlante unico delle particelle: un solo batch per tutti gli effetti. */
export function ensureFxAtlas(s: Phaser.Scene) {
  ensureEffects(s); if (s.textures.exists('fx')) return;
  const cv = canvas(64 * FR.length, 64), c = cv.getContext('2d')!; c.lineCap = 'round';
  FR.forEach((f, i) => {
    c.save(); c.beginPath(); c.rect(i * 64, 0, 64, 64); c.clip(); c.translate(i * 64 + 32, 32); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
    if (f === 'glow') glow(c, 0, 0, 31, '#ffffff', 1);
    else if (f === 'dot') { glow(c, 0, 0, 16, '#ffffff', 0.7); c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); }
    else if (f === 'streak') { const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, '#fff'); g.addColorStop(1, 'rgba(255,255,255,.6)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 30, 4, 0, 0, TAU); c.fill(); }
    else if (f === 'smoke') { const B = [[-10, 6, 15], [10, 7, 14], [-1, -8, 16]]; for (const [col, k, d] of [['#a8a8a8', 1, 0], ['#dadada', 0.78, 0.16], ['#ffffff', 0.48, 0.32]] as const) { c.fillStyle = col; for (const [x, y, r] of B) { c.beginPath(); c.arc(x - r * d * 0.7, y - r * d, r * k, 0, TAU); c.fill(); } } }
    else if (f === 'shard') { c.beginPath(); c.moveTo(-14, 10); c.lineTo(2, -18); c.lineTo(16, 6); c.lineTo(2, 14); c.fill(); }
    else if (f === 'star') { glow(c, 0, 0, 24, '#ffffff', 0.6); c.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 5 : 28, a = (k / 8) * TAU; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }
    else if (f === 'paper') { c.fillRect(-14, -10, 28, 20); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-9, -4, 18, 2); c.fillRect(-9, 2, 13, 2); }
    else if (f === 'ring') { c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.stroke(); }
    else { c.beginPath(); c.ellipse(0, 0, 18, 7, 0.4, 0, TAU); c.fill(); }
    c.restore();
  });
  const t = s.textures.addCanvas('fx', cv)!; FR.forEach((f, i) => t.add(f, 0, i * 64, 0, 64, 64));
  const v = canvas(256, 144), d = v.getContext('2d')!, g = d.createRadialGradient(128, 72, 50, 128, 72, 150); g.addColorStop(0, 'rgba(10,4,24,0)'); g.addColorStop(1, 'rgba(10,4,24,.62)'); d.fillStyle = g; d.fillRect(0, 0, 256, 144); s.textures.addCanvas('vign', v);
}
interface Timed { t: number; max: number; f: (a: G2, n: G2, k: number) => void }
/** Le cifre dei danni si dipingono una volta sola: un testo nuovo a ogni colpo costava una tela intera da ricaricare. */
function ensureDigits(s: Phaser.Scene) { if (s.textures.exists('cifre')) return; const t = s.textures.createCanvas('cifre', 480, 64)!, c = t.context; c.font = '900 44px "Alegreya Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (let i = 0; i < 10; i++) { const x = i * 48 + 24; c.strokeStyle = '#160d22'; c.lineWidth = 9; c.strokeText(String(i), x, 33); c.fillStyle = '#ffffff'; c.fillText(String(i), x, 33); t.add(i, 0, i * 48, 0, 48, 64); } t.refresh(); }
export class Fx {
  pool: P[] = []; idx = 0; big: S[] = []; held: Phaser.GameObjects.Image[] = []; hi = 0; layN: Phaser.GameObjects.Container; layA: Phaser.GameObjects.Container; gA: G2; gN: G2; gB: G2; timed: Timed[] = []; shakeAmt = 0; flashA = 0; flashC = 0xffffff; get q() { return parts(); }
  nums: { c: Phaser.GameObjects.Container; im: Phaser.GameObjects.Image[]; life: number; vy: number; k: number }[] = []; ni = 0;
  texts: { t: Phaser.GameObjects.Text; life: number; vy: number }[] = []; ti = 0; flashImg: Phaser.GameObjects.Rectangle; vign: Phaser.GameObjects.Image;
  constructor(public s: GameScene) {
    ensureFxAtlas(s); ensureDigits(s);
    this.gB = s.add.graphics().setDepth(18); this.layN = s.add.container(0, 0).setDepth(55); this.gN = s.add.graphics().setDepth(56);
    this.layA = s.add.container(0, 0).setDepth(60); this.gA = s.add.graphics().setDepth(61).setBlendMode(Phaser.BlendModes.ADD);
    const mk = (n: number, add: boolean) => { for (let i = 0; i < n; i++) { const im = s.add.image(0, 0, 'fx', 'dot').setVisible(false); if (add) im.setBlendMode(Phaser.BlendModes.ADD); (add ? this.layA : this.layN).add(im); this.pool.push({ im, on: false, add, x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: 1, s0: 1, s1: 0, a: 1, vr: 0, stretch: false }); } };
    mk(Math.round(110 * this.q) + 20, false); mk(Math.round(240 * this.q) + 40, true);
    for (let i = 0; i < 46; i++) this.big.push({ im: s.add.image(0, 0, 'fx2', 'urto').setVisible(false), on: false, t: 0, o: { t: 1, r: 1 }, x: 0, y: 0 });
    for (let i = 0; i < 14; i++) { const im = Array.from({ length: 5 }, () => s.add.image(0, 0, 'cifre', 0).setVisible(false)); this.nums.push({ c: s.add.container(0, 0, im).setDepth(70).setVisible(false), im, life: 0, vy: 0, k: 1 }); }
    for (let i = 0; i < 5; i++) this.texts.push({ t: s.add.text(0, 0, '', { fontFamily: '"Alegreya Sans"', fontSize: '44px', fontStyle: '900', color: '#fff', stroke: '#160d22', strokeThickness: 9 }).setOrigin(0.5).setDepth(70).setVisible(false), life: 0, vy: 0 });
    this.vign = s.add.image(0, 0, 'vign').setOrigin(0).setDepth(89); this.flashImg = s.add.rectangle(0, 0, 10, 10, 0xffffff).setOrigin(0).setDepth(90).setAlpha(0);
  }
  private free(add: boolean) { const n = this.pool.length; for (let i = 0; i < n; i++) { const p = this.pool[(this.idx + i) % n]; if (!p.on && p.add === add) { this.idx = (this.idx + i + 1) % n; return p; } } return null; }
  burst(x: number, y: number, o: Burst) {
    const n = Math.max(1, Math.round(o.n * this.q)), cs = Array.isArray(o.col) ? o.col : [o.col ?? '#ffffff'];
    for (let i = 0; i < n; i++) {
      const p = this.free(o.add ?? true); if (!p) return; const a = (o.ang ?? 0) + (Math.random() - 0.5) * (o.spread ?? TAU), sp = rand(...(o.sp ?? [60, 240])), r = (o.r ?? 0) * Math.sqrt(Math.random()), ra = Math.random() * TAU;
      p.on = true; p.x = x + Math.cos(ra) * r; p.y = y + Math.sin(ra) * r; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.g = o.g ?? 0; p.drag = o.drag ?? 2.5; p.t = 0; p.life = rand(...(o.life ?? [0.25, 0.6])); const k = rand(0.7, 1.25); p.s0 = (o.s0 ?? 0.4) * k; p.s1 = (o.s1 ?? 0) * k; p.a = o.a ?? 1; p.vr = o.vr ? rand(-o.vr, o.vr) : 0; p.stretch = !!o.stretch; p.tx = o.to;
      p.im.setFrame(o.tex ?? 'dot').setTint(hex(pick(cs))).setVisible(true).setPosition(p.x, p.y).setRotation(o.stretch ? a : o.vr ? Math.random() * TAU : 0).setScale(p.s0).setAlpha(p.a);
    }
  }
  /** r = raggio in gioco del bordo esterno. Le forme «low» stanno dietro ai personaggi. */
  spr(f: string, x: number, y: number, col: string, o: Spr) {
    let q = this.big.find((b) => !b.on); if (!q) q = this.big.reduce((a, b) => (b.t / b.o.t > a.t / a.o.t ? b : a)); q.on = true; q.t = 0; q.o = o; q.x = x; q.y = y;
    q.im.setFrame(f).setTint(hex(col)).setBlendMode(o.add === false ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD).setDepth(o.low ? 19 : o.add === false ? 57 : 62).setFlip(!!o.flipX, !!o.flipY).setVisible(true); this.stepBig(q, 0);
  }
  /** Forma tenuta viva da chi la chiama a ogni fotogramma (scudo, lune, vortici). */
  put(f: string, x: number, y: number, col: string, r: number, o: { sx?: number; sy?: number; rot?: number; a?: number; add?: boolean; low?: boolean; flipX?: boolean } = {}) {
    const m = f === 'moon', im = this.held[this.hi] ?? (this.held[this.hi] = this.s.add.image(0, 0, 'fx2', 'urto')); this.hi++; im.setTexture(m ? 'shots' : 'fx2', f).setTint(hex(col)).setBlendMode(o.add === false ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD).setDepth(o.low ? 19 : o.add === false ? 57 : 62).setPosition(x, y).setScale((r / (m ? 26 : 121)) * (o.sx ?? 1), (r / (m ? 26 : 121)) * (o.sy ?? 1)).setRotation(o.rot ?? 0).setAlpha(o.a ?? 1).setFlip(!!o.flipX, false).setVisible(true);
  }
  private stepBig(q: S, dt: number) {
    const o = q.o; q.t += dt; const k = q.t / o.t; if (k >= 1) { q.on = false; q.im.setVisible(false); return; } const e = (o.ease ?? easeOut)(k), r = lerp(o.r, o.r1 ?? o.r, e) / 121, h = o.hold ?? 0.35; if (o.at) { const p = o.at(); q.x = p.x; q.y = p.y; }
    q.im.setPosition(q.x, q.y).setScale(r * (o.sx ?? 1), r * (o.sy ?? 1)).setRotation(lerp(o.rot ?? 0, o.rot1 ?? o.rot ?? 0, e)).setAlpha((o.a ?? 1) * (k < h ? 1 : 1 - (k - h) / (1 - h)));
  }
  timedFx(max: number, f: Timed['f']) { this.timed.push({ t: 0, max, f }); }
  update(dt: number, raw: number) {
    if (this.sums.size) this.flushSums(dt);
    for (const p of this.pool) {
      if (!p.on) continue; p.t += dt; const k = p.t / p.life; if (k >= 1) { p.on = false; p.im.setVisible(false); continue; }
      if (p.tx) { const q = p.tx(), e = k * k; p.x = lerp(p.x + p.vx * dt * (1 - k), q.x, e * 0.35); p.y = lerp(p.y + p.vy * dt * (1 - k), q.y, e * 0.35); }
      else { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      const s = lerp(p.s0, p.s1, k); p.im.setPosition(p.x, p.y).setScale(s, p.stretch ? s * 0.8 : s).setAlpha(p.a * (k > 0.6 ? (1 - k) / 0.4 : 1)); if (p.stretch) p.im.setRotation(Math.atan2(p.vy, p.vx)); else p.im.rotation += p.vr * dt;
    }
    for (const q of this.big) if (q.on) this.stepBig(q, dt);
    for (let i = this.timed.length - 1; i >= 0; i--) { const t = this.timed[i]; t.t += dt; if (t.t >= t.max) this.timed.splice(i, 1); else t.f(this.gA, this.gN, t.t / t.max); }
    for (const t of this.texts) if (t.life > 0) { t.life -= raw; t.vy += 160 * raw; t.t.y += t.vy * raw; t.t.setAlpha(clamp(t.life * 3, 0, 1)); if (t.life <= 0) t.t.setVisible(false); }
    for (const n of this.nums) if (n.life > 0) { n.life -= raw; n.vy += 160 * raw; n.c.y += n.vy * raw; const a = 0.7 - n.life; n.c.setAlpha(clamp(n.life * 3, 0, 1)).setScale(n.k * (a < 0.12 ? 1.6 - (a / 0.12) * 0.6 : 1)); if (n.life <= 0) n.c.setVisible(false); }
    this.shakeAmt = Math.max(0, this.shakeAmt - raw * (this.shakeAmt * 5 + 6)); const v = this.s.view;
    this.flashA = Math.max(0, this.flashA - raw * 3.4); this.flashImg.setPosition(v.x - 10, v.y - 10).setSize(v.w + 20, v.h + 20).setFillStyle(this.flashC, 1).setAlpha(this.flashA);
    this.vign.setVisible(step() === 0).setPosition(v.x - 4, v.y - 4).setDisplaySize(v.w + 8, v.h + 8);
  }
  begin() { for (const h of this.held) h.setVisible(false); this.hi = 0; this.gA.clear(); this.gN.clear(); this.gB.clear(); }
  shake(a: number) { if (save.settings.shake) this.shakeAmt = Math.min(26, Math.max(this.shakeAmt, a)); }
  flash(c: string, a = 0.5) { this.flashC = hex(c); this.flashA = Math.max(this.flashA, matchMedia('(prefers-reduced-motion: reduce)').matches ? a * 0.35 : a); }
  text(x: number, y: number, s: string, col = '#fff', size = 1) { if (/^\d{1,5}$/.test(s)) { const n = this.nums[this.ni++ % this.nums.length], L = s.length, c = hex(col); n.life = 0.7; n.vy = -110; n.k = 0.42 * size; n.im.forEach((im, i) => { im.setVisible(i < L); if (i < L) im.setFrame(+s[i]).setTint(c).setX((i - (L - 1) / 2) * 25); }); n.c.setPosition(x + rand(-10, 10), y).setVisible(true).setAlpha(1).setScale(n.k * 1.6); return; } const t = this.texts[this.ti++ % this.texts.length]; t.life = 0.7; t.vy = -110; t.t.setText(s).setColor(col).setPosition(x + rand(-10, 10), y).setScale(0.42 * size).setVisible(true).setAlpha(1); this.s.tweens.add({ targets: t.t, scale: { from: 0.7 * size, to: 0.42 * size }, duration: 140, ease: 'Back.out' }); }
  /* ── effetti composti ── */
  /** L'impatto va nella direzione del colpo: stella allungata, scoppio di colore, schegge in avanti. */
  hit(x: number, y: number, dir: number, col = '#ffd98a', big = false) {
    const a = rand(-0.45, 0.45), k = big ? 1.5 : 1; if (big) this.spr('scoppio', x, y, '#1a0c2c', { t: 0.2, r: 62, r1: 96, rot: rand(0, 6), add: false, a: 0.8, hold: 0.2 });
    this.spr('scoppio', x, y, col, { t: big ? 0.2 : 0.14, r: 20 * k, r1: 44 * k, rot: rand(0, 6), add: false, hold: 0.3 }); this.spr('lampo', x + dir * 10, y, '#ffffff', { t: 0.12, r: 30 * k, r1: 70 * k, rot: a, add: false, hold: 0.4 }); this.spr('lampo', x, y, col, { t: 0.18, r: 64 * k, r1: 30 * k, rot: a + 1.45, sy: 0.6 });
    if (big) this.spr('urto', x, y, col, { t: 0.26, r: 20, r1: 96, sx: 0.5, rot: a, a: 0.9, hold: 0.1 });
    this.burst(x, y, { n: big ? 13 : 6, tex: 'streak', col: [col, '#ffffff'], ang: dir > 0 ? 0 : Math.PI, spread: big ? 1.7 : 1.3, sp: [260, big ? 860 : 600], s0: 0.66, s1: 0.1, life: [0.12, 0.3], stretch: true, drag: 4 });
  }
  explode(x: number, y: number, r: number, col: string, col2 = '#ffffff') {
    const k = r / 90, a = rand(0, 6); this.spr('scoppio', x, y, '#1a0c2c', { t: 0.3, r: r * 0.6, r1: r * 1.12, rot: a, add: false, a: 0.75, hold: 0.2 }); this.spr('scoppio', x, y, col, { t: 0.24, r: r * 0.45, r1: r * 1.02, rot: a, rot1: a + 0.2, add: false, hold: 0.45 }); this.spr('scoppio', x, y, col2, { t: 0.15, r: r * 0.3, r1: r * 0.66, rot: a + 1, add: false, hold: 0.5 });
    this.spr('urto', x, y, col, { t: 0.4, r: r * 0.35, r1: r * 1.3, a: 0.95, hold: 0.12 });
    this.burst(x, y, { n: 12 * Math.min(k, 1.8), tex: 'streak', col: [col, col2], sp: [300 * k, 760 * k], s0: 0.95, s1: 0.1, stretch: true, life: [0.2, 0.5], drag: 3.4 });
    this.burst(x, y, { n: 7 * Math.min(k, 1.6), tex: 'smoke', col: [col, mixHex(col, '#2a1840', 0.55), '#4a3560'], sp: [60, 230 * k], s0: 0.7 * k, s1: 0.1, add: false, a: 0.95, life: [0.3, 0.62], vr: 2, r: r * 0.35, g: -60 }); this.burst(x, y, { n: 8, tex: 'dot', col: [col, col2], sp: [80, 420 * k], g: 700, s0: 0.42, life: [0.4, 0.8], drag: 1 });
    this.shake(5 + 6 * k);
  }
  /** Terra che si spacca sotto un colpo pesante. */
  crack(x: number, y: number, r: number, col: string) { this.spr('crepa', x, y, '#160d22', { t: 0.9, r: r * 0.7, r1: r, add: false, a: 0.85, hold: 0.5, low: true }); this.spr('crepa', x, y, col, { t: 0.45, r: r * 0.7, r1: r, hold: 0.25, low: true }); }
  /** Fotogramma d'impatto: per un istante il mondo diventa buio e resta solo il colpo. */
  private sums = new Map<object, { o: { x: number; y: number; h: number }; v: number; t: number; c: string }>();
  /** I danni a raffica diventano un numero solo, invece di una nuvola di cifre. */
  tally(o: { x: number; y: number; h: number }, v: number, c: string) { const q = this.sums.get(o); if (q) { q.v += v; if (q.t < 0.12) q.t = 0.12; } else this.sums.set(o, { o, v, t: 0.3, c }); }
  private flushSums(dt: number) { for (const [k, q] of this.sums) if ((q.t -= dt) <= 0 || q.v > 90) { this.text(q.o.x, q.o.y - q.o.h * 0.85, String(Math.round(q.v)), q.c, q.v > 40 ? 1.3 : 1); this.sums.delete(k); } }
  /** Il segno che precede un attacco: oro = si può spezzare, rosso = scatta. L'arco si chiude quando parte. */
  sign(x: number, y: number, gold: boolean, k: number, z: number) {
    const v = this.s.view, g = this.gN, c = gold ? 0xffd24a : 0xff4a4a, r = 19 * z * (gold ? 1 + 0.08 * Math.sin(k * 40) : 1); x = clamp(x, v.x + 40, v.x + v.w - 40); y = clamp(y, v.y + 104, v.y + v.h - 60); g.fillStyle(0x160d22, 0.92).fillCircle(x, y, r + 5); g.lineStyle(5 * z, c, 1).beginPath(); g.arc(x, y, r + 1, -1.57, -1.57 + 6.283 * k); g.strokePath(); g.fillStyle(c, 1);
    if (gold) g.fillPoints([{ x, y: y - r * 0.66 }, { x: x + r * 0.5, y }, { x, y: y + r * 0.66 }, { x: x - r * 0.5, y }] as never, true); else { g.fillPoints([{ x: x - r * 0.2, y: y - r * 0.62 }, { x: x + r * 0.2, y: y - r * 0.62 }, { x: x + r * 0.11, y: y + r * 0.18 }, { x: x - r * 0.11, y: y + r * 0.18 }] as never, true); g.fillCircle(x, y + r * 0.48, r * 0.17); }
  }
  impact(x: number, y: number, col: string, t = 0.16) { const c = hex(col), a0 = Math.random() * TAU, n = 18, w = Array.from({ length: n }, () => [rand(0.02, 0.07), rand(90, 190)]); this.timedFx(t, (g, _n, k) => { const v = this.s.view, R = v.w; this.gB.fillStyle(0x0a0414, 0.82 * (1 - k * k)).fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); w.forEach(([q, r0], i) => { const a = a0 + (i / n) * TAU; g.fillStyle(i % 3 ? c : 0xffffff, 0.75 * (1 - k)).fillTriangle(x + Math.cos(a) * r0 * (1 + k), y + Math.sin(a) * r0 * (1 + k), x + Math.cos(a - q) * R, y + Math.sin(a - q) * R, x + Math.cos(a + q) * R, y + Math.sin(a + q) * R); }); }); }
  ring(x: number, y: number, r: number, col: string, t = 0.36, w = 11) { if (r < 260) { this.spr('urto', x, y, col, { t, r: r * 0.25, r1: r, a: clamp(0.45 + w * 0.045, 0.5, 1), hold: 0.15 }); return; } const c = hex(col); this.timedFx(t, (a, _n, k) => { const e = easeOut(k); a.lineStyle(w * (1 - k) + 1, c, 1 - k); a.strokeCircle(x, y, r * e); a.lineStyle(w * 0.4 * (1 - k) + 0.6, 0xffffff, 0.8 * (1 - k)); a.strokeCircle(x, y, r * e); }); }
  dust(x: number, y: number, n = 6, dir = 0) { this.burst(x, y - 3, { n, tex: 'smoke', col: [this.s.wd.top, mixHex(this.s.wd.ground, '#ffffff', 0.25)], ang: dir ? (dir > 0 ? -0.25 : Math.PI + 0.25) : -Math.PI / 2, spread: dir ? 0.9 : 3, sp: [30, 130], s0: 0.44, s1: 0.06, add: false, a: 0.9, life: [0.25, 0.5], vr: 2 }); }
  /** Fendente: un'ombra scura che stacca dallo sfondo, il colore del colpo, il filo bianco. La punta segue il gesto. */
  slash(x: number, y: number, r: number, a0: number, a1: number, dir: number, col: string, t = 0.2, th = 0.42) {
    const up = a1 < a0, tip = up ? -TIP : TIP, z = (a: number) => (dir > 0 ? a - tip : tip - a), span = a1 - a0, b = { rot: z(a0 + span * 0.42), rot1: z(a1), flipX: dir < 0, flipY: up }, q = 0.86 + th * 0.3;
    this.spr('falce', x, y, '#1a0c2c', { ...b, t: t * 1.25, r: r * 1.07, r1: r * 1.12, add: false, a: 0.6, hold: 0.45 }); this.spr('falce', x, y, col, { ...b, t: t * 1.2, r, r1: r * 1.05, sy: q, a: 1, hold: 0.5 }); this.spr('falce', x, y, col, { ...b, t: t * 1.45, r: r * 0.86, r1: r * 0.94, rot: z(a0 + span * 0.25), rot1: z(a1 - span * 0.12), a: 0.5, hold: 0.3 }); this.spr('filo', x, y, '#ffffff', { ...b, t, r: r * 1.0, r1: r * 1.04, a: 0.95, hold: 0.45 });
  }
  bolt(x0: number, y0: number, x1: number, y1: number, col: string, w = 7, t = 0.24, jag = 26) {
    const c = hex(col), mk = () => { const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34)), p: [number, number][] = []; const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; for (let i = 0; i <= n; i++) { const u = i / n, o = i && i < n ? rand(-jag, jag) : 0; p.push([lerp(x0, x1, u) + (nx / l) * o, lerp(y0, y1, u) + (ny / l) * o]); } return p; };
    const br = (pp: [number, number][]) => pp.filter((_, i) => i > 1 && i < pp.length - 1 && Math.random() < 0.3).map(([x, y]) => { const a = Math.atan2(y1 - y0, x1 - x0) + rand(-1, 1), L = rand(34, 90); return [[x, y], [x + Math.cos(a) * L * 0.5 + rand(-8, 8), y + Math.sin(a) * L * 0.5 + rand(-8, 8)], [x + Math.cos(a) * L, y + Math.sin(a) * L]] as [number, number][]; });
    let p = mk(), q = br(p), f = 0; this.timedFx(t, (g, n, k) => { if (++f % 4 === 0) { p = mk(); q = br(p); } const dr = (G: G2, pp: [number, number][], ww: number, cc: number, al: number) => { G.lineStyle(ww, cc, al); G.beginPath(); pp.forEach((v, i) => (i ? G.lineTo(v[0], v[1]) : G.moveTo(v[0], v[1]))); G.strokePath(); }; const a = 1 - k * k; dr(n, p, w * 2, 0x1a0c2c, 0.5 * a); dr(n, p, w * 1.15, c, a); dr(g, p, w * 2.6, c, 0.22 * a); for (const b of q) { dr(n, b, w * 0.5, c, a); dr(n, b, w * 0.18, 0xffffff, a); } dr(n, p, w * 0.42, 0xffffff, a); });
  }
}
