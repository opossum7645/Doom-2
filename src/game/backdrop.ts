import { lean } from '../core/quality';
import Phaser from 'phaser';
import { clamp, hex, lerp, mix, rand, rgba, TAU } from '../core/math';
import { canvas, glow } from '../art/paint';
import { FRONT_H, LAYER_H, LAYER_W, paintFront, paintLayer, paintSky } from '../art/scenery';
import type { WorldDef } from '../data/worlds';
export interface View { x: number; y: number; w: number; h: number }

function sunTex(w: WorldDef) {
  const cv = canvas(512, 512), c = cv.getContext('2d')!; c.translate(256, 256); glow(c, 0, 0, 250, w.sun, 0.75);
  for (let i = 0; i < 24; i++) { c.save(); c.rotate((i / 24) * TAU); c.fillStyle = rgba(w.sun, i % 2 ? 0.34 : 0.2); c.beginPath(); c.moveTo(-9, -88); c.quadraticCurveTo(i % 4 ? 10 : -12, -120, 0, i % 2 ? -152 : -184); c.quadraticCurveTo(i % 4 ? 14 : -4, -120, 9, -88); c.fill(); c.restore(); }
  const g = c.createRadialGradient(-20, -24, 6, 0, 0, 92); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, mix(w.sun, '#ffffff', 0.62)); g.addColorStop(1, w.sun); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 90, 0, TAU); c.fill(); return cv;
}
/** Cielo, sole eclissabile, tre strati in parallasse, atmosfera in movimento. */
/** Righe vuote in cima a ogni fondale: non si disegnano, perché anche il trasparente costa (misurate da tools/vuoto.cjs). */
const VOID = [[167, 147, 87], [216, 175, 146], [225, 238, 197], [142, 3, 56], [193, 127, 140], [175, 131, 148], [146, 47, 230], [181, 35, 46], [225, 212, 302], [233, 267, 250], [180, 180, 171], [237, 159, 221]];
/** Prima riga (da 0 a 1) da cui uno strato è pieno fino in fondo: lì sotto, quello che gli sta dietro non serve disegnarlo. */
const solidFrom = (cv: HTMLCanvasElement) => { const H = 128, t = canvas(96, H), c = t.getContext('2d', { willReadFrequently: true })!; c.drawImage(cv, 0, 0, 96, H); const p = c.getImageData(0, 0, 96, H).data; let y = H; while (y > 0) { let ok = true; for (let x = 0; x < 96 && ok; x++) ok = p[((y - 1) * 96 + x) * 4 + 3] > 251; if (!ok) break; y--; } return Math.min(1, (y + 1) / H); };
const SOLID = new Map<string, number>();
export class Backdrop {
  sky: Phaser.GameObjects.Image; sun: Phaser.GameObjects.Image; moon: Phaser.GameObjects.Image; halo: Phaser.GameObjects.Image; layers: Phaser.GameObjects.Image[][] = []; keys: string[] = []; motes: { im: Phaser.GameObjects.Image; x: number; y: number; vx: number; vy: number; z: number; t: number }[] = [];
  solid: number[] = []; top: number[] = []; veil: Phaser.GameObjects.Rectangle; fore: Phaser.GameObjects.Image[] = []; rays: Phaser.GameObjects.Graphics; eclipse = 0; t = 0; sunX = 0.72; sunY = 0.27; big = 1; pin = false;
  constructor(public s: Phaser.Scene, public w: WorldDef, quality: number) {
    const add = (k: string, f: () => HTMLCanvasElement) => { const key = `bg${w.id}-${k}`; if (!s.textures.exists(key)) s.textures.addCanvas(key, f()); this.keys.push(key); return key; };
    this.sky = s.add.image(0, 0, add('sky', () => paintSky(w))).setOrigin(0).setDepth(-50);
    this.halo = s.add.image(0, 0, 'fx', 'glow').setDepth(-49).setBlendMode(Phaser.BlendModes.ADD).setTint(hex(w.sun)).setAlpha(0.5); this.sun = s.add.image(0, 0, add('sun', () => sunTex(w))).setDepth(-48);
    if (!s.textures.exists('moon')) { const cv = canvas(256, 256), c = cv.getContext('2d')!; c.fillStyle = '#0c0618'; c.beginPath(); c.arc(128, 128, 122, 0, TAU); c.fill(); c.save(); c.clip(); for (const [x, y, r] of [[90, 90, 20], [160, 120, 30], [110, 170, 24], [60, 140, 12], [170, 190, 14], [150, 56, 12]]) { c.fillStyle = 'rgba(70,50,110,.35)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore(); s.textures.addCanvas('moon', cv); }
    this.moon = s.add.image(0, 0, 'moon').setDepth(-47); this.veil = s.add.rectangle(0, 0, 10, 10, 0x0a0418).setOrigin(0).setDepth(-19).setAlpha(0);
    for (const d of [0, 1, 2] as const) { const key = add('l' + d, () => paintLayer(w, d)), row: Phaser.GameObjects.Image[] = []; for (let i = 0; i < 3; i++) { const im = s.add.image(0, 0, key).setOrigin(0).setDepth(-40 + d * 8), k = im.height / (d ? 640 : 512), y = Math.max(0, VOID[w.id][d] - 8) * k; row.push(im.setCrop(0, y, im.width, im.height - y)); this.top[d] = y; } this.layers.push(row); if (!SOLID.has(key)) SOLID.set(key, solidFrom(s.textures.get(key).getSourceImage() as HTMLCanvasElement)); this.solid[d] = SOLID.get(key)!; }
    const fk = add('front', () => paintFront(w)); for (let i = 0; i < 3; i++) this.fore.push(s.add.image(0, 0, fk).setOrigin(0).setDepth(56)); this.rays = s.add.graphics().setDepth(-17).setBlendMode(Phaser.BlendModes.ADD);
    const n = Math.round((w.id === 8 ? 60 : 30) * quality); const tex = [['dot', w.accent], ['smoke', '#ffffff'], ['dot', '#ffb03a'], ['dot', '#ffd08a'], ['paper', '#fff7e6'], ['petal', '#ffd23f'], ['star', '#ffffff'], ['petal', '#ff8a6a'], ['dot', '#ffffff'], ['dot', '#ffe2a4'], ['star', '#e24bff'], ['petal', '#ffffff']][w.id];
    for (let i = 0; i < n; i++) this.motes.push({ im: s.add.image(0, 0, 'fx', tex[0]).setTint(hex(tex[1])).setDepth(i % 4 ? -18 : 58), x: Math.random(), y: Math.random(), vx: rand(-0.03, 0.01) - (w.id === 9 ? 0.09 : 0), vy: w.id === 8 || w.id === 7 || w.id === 4 || w.id === 5 ? rand(0.03, 0.08) : rand(-0.03, -0.005), z: rand(0.4, 1), t: rand(0, 9) });
  }
  update(dt: number, v: View, width: number) {
    this.t += dt; this.sky.setPosition(v.x, v.y).setDisplaySize(v.w, Math.max(v.h, 560) * 1.05);
    const base = v.y + v.h, sx = v.x + v.w * (this.sunX - (this.pin ? 0 : (v.x / Math.max(width, 1)) * 0.12)), sy = v.y + v.h * this.sunY, R = 0.62 * this.big, e = this.eclipse; this.sun.setPosition(sx, sy).setScale(R * (1 + Math.sin(this.t * 0.9) * 0.012)).setRotation(this.t * 0.02);
    this.halo.setPosition(sx, sy).setScale((lerp(11, 16, e) * this.big) + Math.sin(this.t * 1.3) * 0.4).setAlpha(lerp(0.42, 0.85, e)); const m = (1 - e) * 340 * this.big; this.moon.setPosition(sx + m, sy - m * 0.5).setScale(R * 0.735).setAlpha(Math.min(1, e * 4)); this.veil.setPosition(v.x - 9, v.y - 9).setSize(v.w + 18, v.h + 18).setAlpha(e * 0.5);
    this.layers.forEach((row, d) => { const par = [0.12, 0.3, 0.55][d], sc = 1.0, W = LAYER_W * sc, off = (v.x * par) % W, y = base - (LAYER_H - [60, 45, 25][d]) * sc + (v.y - 132) * -0.12 * (d + 1) * 0.5; row.forEach((im, i) => { im.setPosition(v.x - off + (i - 0) * W - (off < 0 ? W : 0), y).setDisplaySize(W + 1, LAYER_H * sc); im.setVisible(im.x < v.x + v.w && im.x + W > v.x); }); });
    { let lim = base + 4; for (let d = 2; d >= 0; d--) { const row = this.layers[d], y = row[0].y, k = row[0].height / LAYER_H, h = clamp((lim - y) * k, 0, row[0].height) - this.top[d]; for (const im of row) { if (h <= 0) im.setVisible(false); else if (im.visible) im.setCrop(0, this.top[d], im.width, h); } lim = Math.min(lim, y + this.solid[d] * LAYER_H + 3); } const f = this.sky.frame.height; this.sky.setCrop(0, 0, this.sky.frame.width, clamp(((lim - v.y) / this.sky.displayHeight) * f, 1, f)); }
    { const W = LAYER_W, off = (((v.x * 1.35) % W) + W) % W; this.fore.forEach((im, i) => im.setPosition(v.x - off + i * W, Math.max(base, 624) - FRONT_H + 6).setVisible(!this.pin && im.x < v.x + v.w)); }
    this.rays.clear(); this.halo.setVisible(!lean() || e > 0.3); if (!this.pin && !lean()) { const c = hex(this.w.sun), dx = v.x + v.w / 2 - sx; for (let i = 0; i < 5; i += 2) { const a = 0.05 * (1 - e * 0.7) * (0.6 + 0.4 * Math.sin(this.t * 0.5 + i * 1.9)), x = sx + (i - 2) * 120 + dx * 1.2 + Math.sin(this.t * 0.13 + i) * 40; this.rays.fillStyle(c, a).fillTriangle(sx, sy, x - 50 - i * 9, base, x + 60 + i * 9, base); } }
    for (const q of this.motes) { q.t += dt; q.x += (q.vx + Math.sin(q.t) * 0.012) * dt * 3 * q.z; q.y += q.vy * dt * 3 * q.z; const px = ((((q.x - (v.x * q.z) / 1300) % 1) + 1) % 1), py = ((q.y % 1) + 1) % 1; q.im.setPosition(v.x + px * v.w, v.y + py * v.h).setScale((this.w.id === 1 ? 2.2 : 0.13 + q.z * 0.16) * q.z).setAlpha((this.w.id === 1 ? 0.07 : 0.65) * (0.6 + 0.4 * Math.sin(q.t * 2))).setRotation(q.t * 0.7); }
  }
  /** Nel titolo l'eclissi sta davanti alla città, dietro al re. */
  front(big: number) { this.big = big; this.pin = true; this.halo.setDepth(-18.5); this.sun.setDepth(-18.4); this.moon.setDepth(-18.3); }
  destroy() { for (const k of this.keys) if (this.s.textures.exists(k)) this.s.textures.remove(k); }
}
