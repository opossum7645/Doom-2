import Phaser from 'phaser';
import { damp } from '../core/math';
import { canvas, type Part } from './paint';

export interface Bone { n: string; p?: string; x: number; y: number; part?: string; z: number; add?: boolean; r?: number; a?: number }
export interface RigDef { id: string; parts: Record<string, Part>; bones: Bone[]; height: number }
interface Live { d: Bone; img?: Phaser.GameObjects.Image; r: number; x: number; y: number; s: number; sx: number; tr: number; tx: number; ty: number; ts: number; tsx: number; wr: number; wx: number; wy: number; ws: number; parent?: Live }

/** Scheletro 2D: cinematica diretta calcolata a mano, pezzi disegnati come immagini in un solo container. */
export class Rig {
  root: Phaser.GameObjects.Container; bones = new Map<string, Live>(); list: Live[] = [];
  images: Phaser.GameObjects.Image[] = []; tints = new Map<Phaser.GameObjects.Image, number>(); flash = 0; private flashed = 0; soft = false; k = 16; scale = 1; facing = 1; squash = 1;
  constructor(public scene: Phaser.Scene, public def: RigDef) {
    ensureRig(scene, def);
    this.root = scene.add.container(0, 0);
    for (const d of def.bones) {
      const l: Live = { d, r: d.r ?? 0, x: 0, y: 0, s: 1, sx: 1, tr: d.r ?? 0, tx: 0, ty: 0, ts: 1, tsx: 1, wr: 0, wx: 0, wy: 0, ws: 1, parent: d.p ? this.bones.get(d.p) : undefined };
      this.bones.set(d.n, l); this.list.push(l);
    }
    for (const l of [...this.list].sort((a, b) => a.d.z - b.d.z)) {
      if (!l.d.part) continue;
      const p = def.parts[l.d.part];
      const im = scene.add.image(0, 0, `${def.id}:${l.d.part}`).setOrigin(p.ox / p.w, p.oy / p.h);
      if (l.d.add) im.setBlendMode(Phaser.BlendModes.ADD);
      if (l.d.a !== undefined) im.setAlpha(l.d.a);
      l.img = im; this.images.push(im); this.root.add(im);
    }
  }
  has(n: string) { return this.bones.has(n); }
  /** Imposta la posa bersaglio di un osso. */
  set(n: string, r?: number, x = 0, y = 0, s = 1, sx = 1) { const b = this.bones.get(n); if (!b) return; if (r !== undefined) b.tr = r + (b.d.r ?? 0); b.tx = x; b.ty = y; b.ts = s; b.tsx = sx; }
  snap(n: string, r: number) { const b = this.bones.get(n); if (b) b.r = b.tr = r + (b.d.r ?? 0); }
  img(n: string) { return this.bones.get(n)?.img; }
  alpha(n: string, a: number) { this.bones.get(n)?.img?.setAlpha(a); }
  tint(c: number | null) { for (const i of this.images) { if (c === null) i.clearTint(); else i.setTint(c); } }
  tintOnly(n: string, c: number) { const i = this.img(n); if (i) { i.setTint(c); this.tints.set(i, c); } }
  update(dt: number, x: number, y: number, facing: number) {
    this.facing = facing;
    this.root.setPosition(x, y); this.root.setScale(facing * this.scale * (2 - this.squash), this.scale * this.squash);
    for (const l of this.list) {
      const k = this.k;
      l.r = damp(l.r, l.tr, k, dt); l.x = damp(l.x, l.tx, k, dt); l.y = damp(l.y, l.ty, k, dt); l.s = damp(l.s, l.ts, k, dt); l.sx = damp(l.sx, l.tsx, k, dt);
      const p = l.parent, lx = l.d.x + l.x, ly = l.d.y + l.y;
      if (p) { const c = Math.cos(p.wr), s = Math.sin(p.wr); l.wx = p.wx + (lx * c - ly * s) * p.ws; l.wy = p.wy + (lx * s + ly * c) * p.ws; l.wr = p.wr + l.r; l.ws = p.ws * l.s; }
      else { l.wx = lx; l.wy = ly; l.wr = l.r; l.ws = l.s; }
      if (l.img) { const S = 1 / this.def.parts[l.d.part!].s; l.img.setPosition(l.wx, l.wy).setRotation(l.wr).setScale(S * l.ws * l.sx, S * l.ws); }
    }
    if (this.flash > 0) { this.flash -= dt; if (this.flashed++ < 1 && !this.soft) for (const i of this.images) i.setTintFill(0xfff0d0); else for (const i of this.images) i.setTint(0xff9a86); if (this.flash <= 0) { this.flashed = 0; for (const i of this.images) { const t = this.tints.get(i); i.clearTint(); if (t !== undefined) i.setTint(t); } } }
  }
  /** Posizione mondo di un osso (con scostamento locale). */
  at(n: string, ox = 0, oy = 0): { x: number; y: number; r: number } {
    const l = this.bones.get(n); if (!l) return { x: this.root.x, y: this.root.y, r: 0 };
    const c = Math.cos(l.wr), s = Math.sin(l.wr);
    return { x: this.root.x + (l.wx + (ox * c - oy * s) * l.ws) * this.root.scaleX, y: this.root.y + (l.wy + (ox * s + oy * c) * l.ws) * this.root.scaleY, r: l.wr * this.facing };
  }
  destroy() { this.root.destroy(); }
}
export function ensureRig(scene: Phaser.Scene, def: RigDef) {
  for (const k in def.parts) { const key = `${def.id}:${k}`; if (!scene.textures.exists(key)) scene.textures.addCanvas(key, def.parts[k].c); }
}
export function dropRig(scene: Phaser.Scene, def: RigDef) { for (const k in def.parts) { const key = `${def.id}:${k}`; if (scene.textures.exists(key)) scene.textures.remove(key); } }

/** Ritratto statico di uno scheletro su canvas 2D, per carte e archivio. */
export function portrait(def: RigDef, w: number, h: number, zoom: number, cx: number, cy: number, pose: Record<string, number> = {}) {
  const cv = canvas(w, h), c = cv.getContext('2d')!;
  const W = new Map<string, { x: number; y: number; r: number }>();
  for (const b of def.bones) {
    const r0 = (b.r ?? 0) + (pose[b.n] ?? 0), p = b.p ? W.get(b.p) : undefined;
    if (p) { const k = Math.cos(p.r), s = Math.sin(p.r); W.set(b.n, { x: p.x + b.x * k - b.y * s, y: p.y + b.x * s + b.y * k, r: p.r + r0 }); } else W.set(b.n, { x: b.x, y: b.y, r: r0 });
  }
  c.translate(cx, cy); c.scale(zoom, zoom); c.imageSmoothingQuality = 'high';
  for (const b of [...def.bones].sort((a, d) => a.z - d.z)) {
    if (!b.part) continue; const p = def.parts[b.part], t = W.get(b.n)!;
    c.save(); c.globalAlpha = b.a ?? 1; if (b.add) c.globalCompositeOperation = 'lighter';
    c.translate(t.x, t.y); c.rotate(t.r); c.drawImage(p.c, -p.ox, -p.oy, p.w, p.h); c.restore();
  }
  return cv;
}
