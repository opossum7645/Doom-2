import { approach, clamp } from '../core/math';

/**
 * Fisica pura (nessuna dipendenza da Phaser): griglia, piattaforme dinamiche e movimento del protagonista.
 * La stessa identica logica gira nel gioco e nel test di completabilità dei livelli.
 */
export const TILE = 48;
export const enum T { Empty = 0, Solid = 1, OneWay = 2, Break = 3, BeltR = 4, BeltL = 5, Spike = 6 }

export interface Body {
  x: number; y: number; w: number; h: number; // x = centro, y = piedi
  vx: number; vy: number;
  grounded: boolean; wall: number; ceil: boolean;
  plat: Plat | null; drop: number; belt: number;
}
export const makeBody = (x: number, y: number, w: number, h: number): Body =>
  ({ x, y, w, h, vx: 0, vy: 0, grounded: false, wall: 0, ceil: false, plat: null, drop: 0, belt: 0 });

export type PlatKind = 'h' | 'v' | 'crumble' | 'timedA' | 'timedB';
export interface Plat {
  kind: PlatKind; x: number; y: number; w: number; // x,y = angolo alto-sinistra
  ox: number; oy: number; dx: number; dy: number; phase: number;
  on: boolean; t: number; touched: boolean;
}
export const TIMED_PERIOD = 4.2;

export class World {
  cols: number; rows: number; g: Uint8Array; plats: Plat[] = []; time = 0;
  updrafts: { x: number; y: number; w: number; h: number }[] = [];
  gravity = 1; ice = false;
  constructor(cols: number, rows: number) { this.cols = cols; this.rows = rows; this.g = new Uint8Array(cols * rows); }
  at(tx: number, ty: number): number {
    if (tx < 0 || tx >= this.cols) return T.Solid;
    if (ty < 0 || ty >= this.rows) return T.Empty;
    return this.g[ty * this.cols + tx];
  }
  set(tx: number, ty: number, v: number) { if (tx >= 0 && tx < this.cols && ty >= 0 && ty < this.rows) this.g[ty * this.cols + tx] = v; }
  solid(tx: number, ty: number) { const t = this.at(tx, ty); return t === T.Solid || t === T.Break || t === T.BeltL || t === T.BeltR; }
  solidAt(x: number, y: number) { return this.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }

  addPlat(kind: PlatKind, x: number, y: number, w: number, phase = 0) {
    const p: Plat = { kind, x, y, w, ox: x, oy: y, dx: 0, dy: 0, phase, on: true, t: 0, touched: false };
    this.plats.push(p); this.placePlat(p, 0); return p;
  }
  private placePlat(p: Plat, dt: number) {
    const px = p.x, py = p.y;
    if (p.kind === 'h') p.x = p.ox + Math.sin(this.time * 0.95 + p.phase) * TILE * 2;
    else if (p.kind === 'v') p.y = p.oy + Math.sin(this.time * 1.05 + p.phase) * TILE * 1.6;
    else if (p.kind === 'crumble') {
      if (p.touched) p.t += dt;
      if (p.on && p.t > 0.62) p.on = false;
      if (!p.on && p.t > 3.2) { p.on = true; p.t = 0; p.touched = false; }
    } else {
      const f = ((this.time + (p.kind === 'timedB' ? TIMED_PERIOD / 2 : 0)) % TIMED_PERIOD) / TIMED_PERIOD;
      p.on = f < 0.66; p.t = f;
    }
    p.dx = p.x - px; p.dy = p.y - py;
  }
  step(dt: number) { this.time += dt; for (const p of this.plats) this.placePlat(p, dt); }

  /** Sposta un corpo risolvendo collisioni con griglia e piattaforme. */
  move(b: Body, dt: number) {
    b.wall = 0; b.ceil = false; b.belt = 0;
    if (b.drop > 0) b.drop -= dt;
    if (b.plat) {
      if (b.plat.on && b.grounded) { b.y = b.plat.y; this.shiftX(b, b.plat.dx); } else b.plat = null;
    }
    this.shiftX(b, b.vx * dt, true);
    const wasY = b.y;
    let ny = b.y + b.vy * dt;
    b.grounded = false; b.plat = null;
    const l = Math.floor((b.x - b.w / 2 + 2) / TILE), r = Math.floor((b.x + b.w / 2 - 2) / TILE);
    if (b.vy >= 0) {
      let best = Infinity;
      const t0 = Math.floor((wasY - 1) / TILE), t1 = Math.floor((ny + 1) / TILE);
      for (let ty = t0; ty <= t1; ty++) for (let tx = l; tx <= r; tx++) {
        const top = ty * TILE, k = this.at(tx, ty);
        if (this.solid(tx, ty) ? wasY <= top + 14 : k === T.OneWay && b.drop <= 0 && wasY <= top + 2) if (ny + 1 >= top && top < best) best = top;
      }
      let pl: Plat | null = null;
      if (b.drop <= 0) for (const p of this.plats) {
        if (!p.on || b.x + b.w / 2 < p.x + 2 || b.x - b.w / 2 > p.x + p.w - 2) continue;
        if (wasY <= p.y - Math.min(p.dy, 0) + 5 && ny + 2 >= p.y && p.y < best) { best = p.y; pl = p; }
      }
      if (best < Infinity) {
        ny = best; b.vy = 0; b.grounded = true;
        if (pl) { b.plat = pl; if (pl.kind === 'crumble') pl.touched = true; }
        else {
          const k = this.at(Math.floor(b.x / TILE), Math.floor((best + 4) / TILE));
          b.belt = k === T.BeltR ? 1 : k === T.BeltL ? -1 : 0;
        }
      }
    } else {
      const ty = Math.floor((ny - b.h) / TILE);
      for (let tx = l; tx <= r; tx++) if (this.solid(tx, ty)) {
        // piccola correzione d'angolo: scivola di lato invece di sbattere
        const left = tx * TILE - (b.x - b.w / 2), right = b.x + b.w / 2 - tx * TILE;
        if (tx === r && right < 14 && !this.solid(tx - 1, ty)) { b.x -= right; continue; }
        if (tx === l && left + TILE < 14 && !this.solid(tx + 1, ty)) { b.x += left + TILE; continue; }
        ny = (ty + 1) * TILE + b.h; b.vy = 0; b.ceil = true; break;
      }
    }
    b.y = ny;
  }
  private shiftX(b: Body, dx: number, setWall = false) {
    if (!dx) return;
    let nx = b.x + dx;
    const dir = dx > 0 ? 1 : -1, edge = nx + (dir * b.w) / 2, tx = Math.floor(edge / TILE);
    const t0 = Math.floor((b.y - b.h + 2) / TILE), t1 = Math.floor((b.y - 3) / TILE);
    for (let ty = t0; ty <= t1; ty++) if (this.solid(tx, ty)) {
      nx = dir > 0 ? tx * TILE - b.w / 2 - 0.01 : (tx + 1) * TILE + b.w / 2 + 0.01;
      if (setWall) { b.vx = 0; b.wall = dir; }
      break;
    }
    b.x = nx;
  }
  spikeHit(b: Body) {
    for (let ty = Math.floor((b.y - b.h + 16) / TILE); ty <= Math.floor((b.y - 2) / TILE); ty++)
      for (let tx = Math.floor((b.x - b.w / 2 + 6) / TILE); tx <= Math.floor((b.x + b.w / 2 - 6) / TILE); tx++)
        if (this.at(tx, ty) === T.Spike && b.y > ty * TILE + 20) return true;
    return false;
  }
  updraft(b: Body) { return this.updrafts.some((u) => b.x > u.x && b.x < u.x + u.w && b.y > u.y && b.y < u.y + u.h + 8); }
}

export const HERO = {
  w: 32, h: 76, speed: 285, accel: 2900, air: 2100, friction: 3300, g: 2150, jump: 800, jump2: 690, cut: 0.45,
  maxFall: 900, coyote: 0.1, buffer: 0.13, dodgeV: 640, dodgeT: 0.24, dodgeCd: 0.5,
};
export interface MoveInput { x: number; jump: boolean; jumpHeld: boolean; dodge: boolean; down: boolean }
export interface MoveState {
  coyote: number; buffer: number; jumps: number; dodge: number; dodgeCd: number; airDodge: boolean; facing: number;
  jumped: 0 | 1 | 2 | 3; dodged: boolean; landed: number; rising: boolean; extra?: number;
}
export const makeMove = (): MoveState => ({ coyote: 0, buffer: 0, jumps: 0, dodge: 0, dodgeCd: 0, airDodge: true, facing: 1, jumped: 0, dodged: false, landed: 0, rising: false });

/** Un passo di movimento del protagonista: corsa, salto variabile, doppio salto, schivata. */
/** Vero se tutto ciò che regge il corpo è una passerella attraversabile, anche quando si sta sul bordo. */
function onLedge(w: World, b: Body) { const y = Math.floor((b.y + 4) / TILE), l = Math.floor((b.x - b.w / 2 + 1) / TILE), r = Math.floor((b.x + b.w / 2 - 1) / TILE); let one = false; for (let x = l; x <= r; x++) { if (w.solid(x, y)) return false; if (w.at(x, y) === T.OneWay) one = true; } return one; }
export function stepHero(w: World, b: Body, m: MoveState, i: MoveInput, dt: number, speedMul = 1, lockX = false) {
  m.jumped = 0; m.dodged = false; m.landed = 0;
  m.dodgeCd -= dt; m.buffer -= dt;
  if (i.jump) m.buffer = HERO.buffer;
  if (b.grounded) { m.coyote = HERO.coyote; m.jumps = 0; m.airDodge = true; } else m.coyote -= dt;
  if (i.x && !lockX && m.dodge <= 0) m.facing = i.x > 0 ? 1 : -1;

  if (i.dodge && m.dodge <= 0 && m.dodgeCd <= 0 && (b.grounded || m.airDodge)) {
    if (i.x) m.facing = i.x > 0 ? 1 : -1;
    m.dodge = HERO.dodgeT; m.dodgeCd = HERO.dodgeCd + HERO.dodgeT; m.dodged = true;
    if (!b.grounded) m.airDodge = false;
  }
  const g = HERO.g * w.gravity;
  if (m.dodge > 0) {
    const u = clamp(1 - m.dodge / HERO.dodgeT, 0, 1); m.dodge -= dt; b.vx = m.facing * HERO.dodgeV * (1.42 - 0.84 * u); b.vy = 0; // parte di scatto, si posa morbido
    if (m.dodge <= 0) b.vx = m.facing * HERO.speed;
  } else {
    const target = lockX ? 0 : clamp(i.x, -1, 1) * HERO.speed * speedMul;
    let a = target ? (b.grounded ? HERO.accel : HERO.air) : b.grounded ? HERO.friction : HERO.air * 0.7;
    if (w.ice && b.grounded) a *= target ? 0.42 : 0.16;
    b.vx = approach(b.vx, target, a * dt);
    b.vy = Math.min(b.vy + g * (i.jumpHeld && Math.abs(b.vy) < 80 ? 0.6 : 1) * dt, /* un respiro in cima al salto */ HERO.maxFall * (w.gravity < 1 ? 0.7 : 1));
    if (w.updraft(b)) b.vy = Math.max(b.vy - (g + 1500) * dt, -430);
  }
  if (m.buffer > 0 && m.dodge <= HERO.dodgeT * 0.4) {
    if (i.down && b.grounded && (b.plat || onLedge(w, b))) {
      b.drop = 0.18; b.grounded = false; m.buffer = 0; m.coyote = 0;
    } else if (m.coyote > 0) {
      b.vy = -HERO.jump * (w.gravity < 1 ? 0.92 : 1); m.buffer = 0; m.coyote = 0; m.jumped = 1; m.rising = true; m.dodge = 0; b.grounded = false; b.plat = null;
    } else if (m.jumps < 1 + (m.extra ?? 0)) {
      b.vy = -HERO.jump2 * (w.gravity < 1 ? 0.92 : 1); m.buffer = 0; m.jumps++; m.jumped = m.jumps > 1 ? 3 : 2; m.rising = true; m.dodge = 0;
    }
  }
  if (m.rising && !i.jumpHeld && b.vy < -200) { b.vy *= HERO.cut; m.rising = false; }
  if (b.vy >= 0) m.rising = false;
  const was = b.grounded, vy = b.vy;
  w.move(b, dt);
  if (b.belt && m.dodge <= 0) { const v = b.vx; b.vx = b.belt * 110; const gr = b.grounded, pl = b.plat; const y = b.y; w.move({ ...b, vy: 0 }, 0); b.x += w.solidAt(b.x + b.belt * (b.w / 2 + 3), b.y - 10) ? 0 : b.belt * 110 * dt; b.vx = v; b.grounded = gr; b.plat = pl; b.y = y; }
  if (b.grounded && !was) m.landed = vy;
}
