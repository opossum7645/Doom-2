import Phaser from 'phaser';
import { clamp, easeOut, hex, lerp, pick, rand, TAU } from '../core/math';
import { canvas, glow } from '../art/paint';
import { lean, parts } from '../core/quality';
import { save } from '../core/save';
import type { GameScene } from './scene';

type G2 = Phaser.GameObjects.Graphics;
interface P { im: Phaser.GameObjects.Image; on: boolean; add: boolean; x: number; y: number; vx: number; vy: number; g: number; drag: number; t: number; life: number; s0: number; s1: number; a: number; vr: number; stretch: boolean; tx?: () => { x: number; y: number } }
export interface Burst { n: number; tex?: string; col?: string | string[]; sp?: [number, number]; ang?: number; spread?: number; life?: [number, number]; s0?: number; s1?: number; g?: number; drag?: number; add?: boolean; vr?: number; stretch?: boolean; a?: number; r?: number; to?: () => { x: number; y: number } }
const FR = ['glow', 'dot', 'streak', 'smoke', 'shard', 'star', 'paper', 'ring', 'petal'];

/** Atlante unico delle particelle: un solo batch per tutti gli effetti. */
export function ensureFxAtlas(s: Phaser.Scene) {
  if (s.textures.exists('fx')) return;
  const cv = canvas(64 * FR.length, 64), c = cv.getContext('2d')!; c.lineCap = 'round';
  FR.forEach((f, i) => {
    c.save(); c.beginPath(); c.rect(i * 64, 0, 64, 64); c.clip(); c.translate(i * 64 + 32, 32); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
    if (f === 'glow') glow(c, 0, 0, 31, '#ffffff', 1);
    else if (f === 'dot') { glow(c, 0, 0, 16, '#ffffff', 0.7); c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); }
    else if (f === 'streak') { const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, '#fff'); g.addColorStop(1, 'rgba(255,255,255,.6)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 30, 4, 0, 0, TAU); c.fill(); }
    else if (f === 'smoke') { for (const [x, y, r] of [[-9, 4, 16], [9, 6, 15], [0, -8, 17], [2, 5, 18]]) { c.globalAlpha = 0.6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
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
export class Fx {
  pool: P[] = []; idx = 0; layN: Phaser.GameObjects.Container; layA: Phaser.GameObjects.Container; gA: G2; gN: G2; gB: G2; timed: Timed[] = []; shakeAmt = 0; flashA = 0; flashC = 0xffffff; get q() { return parts(); }
  texts: { t: Phaser.GameObjects.Text; life: number; vy: number }[] = []; ti = 0; flashImg: Phaser.GameObjects.Rectangle; vign: Phaser.GameObjects.Image;
  constructor(public s: GameScene) {
    ensureFxAtlas(s);
    this.gB = s.add.graphics().setDepth(18); this.layN = s.add.container(0, 0).setDepth(55); this.gN = s.add.graphics().setDepth(56);
    this.layA = s.add.container(0, 0).setDepth(60); this.gA = s.add.graphics().setDepth(61).setBlendMode(Phaser.BlendModes.ADD);
    const mk = (n: number, add: boolean) => { for (let i = 0; i < n; i++) { const im = s.add.image(0, 0, 'fx', 'dot').setVisible(false); if (add) im.setBlendMode(Phaser.BlendModes.ADD); (add ? this.layA : this.layN).add(im); this.pool.push({ im, on: false, add, x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: 1, s0: 1, s1: 0, a: 1, vr: 0, stretch: false }); } };
    mk(Math.round(110 * this.q) + 20, false); mk(Math.round(240 * this.q) + 40, true);
    for (let i = 0; i < 14; i++) this.texts.push({ t: s.add.text(0, 0, '', { fontFamily: '"Alegreya Sans"', fontSize: '44px', fontStyle: '900', color: '#fff', stroke: '#160d22', strokeThickness: 9 }).setOrigin(0.5).setDepth(70).setVisible(false), life: 0, vy: 0 });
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
  timedFx(max: number, f: Timed['f']) { this.timed.push({ t: 0, max, f }); }
  update(dt: number, raw: number) {
    if (this.sums.size) this.flushSums(dt);
    for (const p of this.pool) {
      if (!p.on) continue; p.t += dt; const k = p.t / p.life; if (k >= 1) { p.on = false; p.im.setVisible(false); continue; }
      if (p.tx) { const q = p.tx(), e = k * k; p.x = lerp(p.x + p.vx * dt * (1 - k), q.x, e * 0.35); p.y = lerp(p.y + p.vy * dt * (1 - k), q.y, e * 0.35); }
      else { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      const s = lerp(p.s0, p.s1, k); p.im.setPosition(p.x, p.y).setScale(s, p.stretch ? s * 0.8 : s).setAlpha(p.a * (k > 0.6 ? (1 - k) / 0.4 : 1)); if (p.stretch) p.im.setRotation(Math.atan2(p.vy, p.vx)); else p.im.rotation += p.vr * dt;
    }
    for (let i = this.timed.length - 1; i >= 0; i--) { const t = this.timed[i]; t.t += dt; if (t.t >= t.max) this.timed.splice(i, 1); else t.f(this.gA, this.gN, t.t / t.max); }
    for (const t of this.texts) if (t.life > 0) { t.life -= raw; t.vy += 160 * raw; t.t.y += t.vy * raw; t.t.setAlpha(clamp(t.life * 3, 0, 1)); if (t.life <= 0) t.t.setVisible(false); }
    this.shakeAmt = Math.max(0, this.shakeAmt - raw * (this.shakeAmt * 5 + 6)); const v = this.s.view;
    this.flashA = Math.max(0, this.flashA - raw * 3.4); this.flashImg.setPosition(v.x - 10, v.y - 10).setSize(v.w + 20, v.h + 20).setFillStyle(this.flashC, 1).setAlpha(this.flashA);
    this.vign.setVisible(!lean()).setPosition(v.x - 4, v.y - 4).setDisplaySize(v.w + 8, v.h + 8);
  }
  begin() { this.gA.clear(); this.gN.clear(); this.gB.clear(); }
  shake(a: number) { if (save.settings.shake) this.shakeAmt = Math.min(26, Math.max(this.shakeAmt, a)); }
  flash(c: string, a = 0.5) { this.flashC = hex(c); this.flashA = Math.max(this.flashA, matchMedia('(prefers-reduced-motion: reduce)').matches ? a * 0.35 : a); }
  text(x: number, y: number, s: string, col = '#fff', size = 1) { const t = this.texts[this.ti++ % this.texts.length]; t.life = 0.7; t.vy = -110; t.t.setText(s).setColor(col).setPosition(x + rand(-10, 10), y).setScale(0.42 * size).setVisible(true).setAlpha(1); this.s.tweens.add({ targets: t.t, scale: { from: 0.7 * size, to: 0.42 * size }, duration: 140, ease: 'Back.out' }); }
  /* ── effetti composti ── */
  hit(x: number, y: number, dir: number, col = '#ffd98a', big = false) {
    this.burst(x, y, { n: big ? 16 : 9, tex: 'streak', col: [col, '#ffffff'], ang: dir > 0 ? 0 : Math.PI, spread: 1.9, sp: [240, big ? 820 : 560], s0: 0.62, s1: 0.1, life: [0.12, 0.3], stretch: true, drag: 4 });
    this.burst(x, y, { n: 1, tex: 'star', col: '#ffffff', sp: [0, 0], s0: big ? 1.7 : 1.05, s1: 0.2, life: [0.1, 0.14], vr: 3 });
    this.burst(x, y, { n: 1, tex: 'glow', col, sp: [0, 0], s0: big ? 3.4 : 2, s1: 0.4, life: [0.14, 0.2] });
  }
  explode(x: number, y: number, r: number, col: string, col2 = '#ffffff') {
    const k = r / 90; this.burst(x, y, { n: 1, tex: 'glow', col: col2, sp: [0, 0], s0: 5.4 * k, s1: 1, life: [0.2, 0.24] }); this.burst(x, y, { n: 18 * Math.min(k, 1.8), tex: 'streak', col: [col, col2], sp: [300 * k, 760 * k], s0: 0.95, s1: 0.1, stretch: true, life: [0.2, 0.5], drag: 3.4 });
    this.burst(x, y, { n: 10 * Math.min(k, 1.6), tex: 'smoke', col: ['#3a2850', '#5a4270'], sp: [30, 170 * k], s0: 0.8 * k, s1: 1.7 * k, add: false, a: 0.7, life: [0.4, 0.8], vr: 2, r: r * 0.3 }); this.burst(x, y, { n: 12, tex: 'dot', col: [col, col2], sp: [80, 420 * k], g: 700, s0: 0.42, life: [0.4, 0.8], drag: 1 });
    this.ring(x, y, r, col); this.shake(5 + 6 * k);
  }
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
  ring(x: number, y: number, r: number, col: string, t = 0.36, w = 11) { const c = hex(col); this.timedFx(t, (a, _n, k) => { const e = easeOut(k); a.lineStyle(w * (1 - k) + 1, c, 1 - k); a.strokeCircle(x, y, r * e); a.lineStyle(w * 0.4 * (1 - k) + 0.6, 0xffffff, 0.8 * (1 - k)); a.strokeCircle(x, y, r * e); }); }
  dust(x: number, y: number, n = 6, dir = 0) { this.burst(x, y - 3, { n, tex: 'smoke', col: [this.s.wd.top, this.s.wd.ground], ang: dir ? (dir > 0 ? -0.25 : Math.PI + 0.25) : -Math.PI / 2, spread: dir ? 0.9 : 3, sp: [30, 130], s0: 0.22, s1: 0.5, add: false, a: 0.6, life: [0.25, 0.5], vr: 2 }); }
  /** Fendente: mezzaluna luminosa che si assottiglia. */
  slash(x: number, y: number, r: number, a0: number, a1: number, dir: number, col: string, t = 0.2, th = 0.42) {
    const c = hex(col), N = 14; this.timedFx(t, (g, _n, k) => {
      const e = easeOut(k * 1.5), from = lerp(a0, a1, clamp(k * 1.6 - 0.62, 0, 1)), to = lerp(a0, a1, clamp(e, 0, 1));
      for (const [cc, w, al] of [[c, 1, 0.75], [0xffffff, 0.45, 0.95]] as const) { const pts: Phaser.Math.Vector2[] = []; for (let i = 0; i <= N; i++) { const a = lerp(from, to, i / N); pts.push(new Phaser.Math.Vector2(x + dir * Math.cos(a) * r, y + Math.sin(a) * r)); } for (let i = N; i >= 0; i--) { const u = i / N, a = lerp(from, to, u), q = r * (1 - th * w * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.86) * (1 - k * 0.6)); pts.push(new Phaser.Math.Vector2(x + dir * Math.cos(a) * q, y + Math.sin(a) * q)); } g.fillStyle(cc, al * (1 - k * 0.7)); g.fillPoints(pts, true); }
    });
  }
  bolt(x0: number, y0: number, x1: number, y1: number, col: string, w = 7, t = 0.24, jag = 26) {
    const c = hex(col), mk = () => { const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34)), p: [number, number][] = []; const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; for (let i = 0; i <= n; i++) { const u = i / n, o = i && i < n ? rand(-jag, jag) : 0; p.push([lerp(x0, x1, u) + (nx / l) * o, lerp(y0, y1, u) + (ny / l) * o]); } return p; };
    let p = mk(), q = mk(), f = 0; this.timedFx(t, (g, _n, k) => { if (++f % 4 === 0) { p = mk(); q = mk(); } const dr = (pp: [number, number][], ww: number, cc: number, al: number) => { g.lineStyle(ww, cc, al); g.beginPath(); pp.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.strokePath(); }; const a = 1 - k; dr(p, w * 2.4, c, 0.3 * a); dr(p, w, c, 0.9 * a); dr(q, w * 0.4, c, 0.7 * a); dr(p, w * 0.42, 0xffffff, a); });
  }
}
