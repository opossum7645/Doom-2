import type Phaser from 'phaser';
import { sfx, vibrate } from '../core/audio';
import { bus } from '../core/bus';
import { clamp, hex, pick, rng, sign } from '../core/math';
import { trib } from '../core/realm';
import { TILE } from '../sim/physics';
import type { Boss } from './boss';
import { Zone } from './entities';
import type { GameScene } from './scene';

/** Quello che resta da fare, in una riga: compare in alto finché non è fatto. */
export interface Goal { x: number; y: number; act: 'colpisci' | 'tocca' | 'scatta' | 'stai' | 'lancia' | 'evita'; dir?: number }
const TXT: Record<string, string> = {
  lanterne: 'Colpisci le lanterne per accenderle', lanterne2: 'Accendi tutte le lanterne prima che si spengano', leve: 'Tira tutte le leve prima che scattino indietro', sigilli: 'Colpisci i sigilli in ordine: uno, due, tre punti', specchi: 'Gira gli specchi con un colpo e porta la luce nell’occhio', sfera: 'Spingi la sfera nel suo nido, a piccoli colpi', stelle: 'Tocca la campana, poi prendi tutte le stelle in tempo', bersaglio: 'Tieni Colpo e rilascia: solo il Disco lanciato arriva ai bersagli', interruttori: 'Ogni lume cambia anche i vicini: accendili tutti', fiamma: 'Porta la fiamma al braciere senza farti colpire', campane: 'Ascolta le campane, poi ripeti la melodia',
};
/** Un oggetto da usare. Il disegno sta in una sola immagine: la luce attorno la mette la scena. */
class Nodo {
  im: Phaser.GameObjects.Image; on = false; t = 0; n = 0; cool = 0; hitT = 0; vx = 0; vy = 0; rot = 0;
  constructor(public s: GameScene, public x: number, public y: number, public key: string, public oy = 0.92, depth = 16) { this.im = s.add.image(x, y, 'o-' + key).setOrigin(0.5, oy).setScale(0.5).setDepth(depth); }
  tex(k: string) { if (this.key !== k) { this.key = k; this.im.setTexture('o-' + k); } }
  /** Centro dell'oggetto, dove lo si colpisce. */
  get cy() { return this.oy > 0.7 ? this.y - 44 : this.y; }
  over(x: number, y: number, w: number, h: number, r = 26) { return this.cool <= 0 && this.x > x - r && this.x < x + w + r && this.cy > y - r && this.cy < y + h + r; }
  near(dx: number, dy = 80) { const h = this.s.hero; return Math.abs(h.x - this.x) < dx && Math.abs(h.y - 40 - this.cy) < dy; }
  bump() { this.cool = 0.3; this.hitT = 0.22; }
  tick(dt: number) { this.t += dt; this.cool -= dt; this.hitT = Math.max(0, this.hitT - dt); const k = 0.5 * (1 + Math.sin(this.hitT * 28) * this.hitT * 0.9); this.im.setScale(k, k).setPosition(this.x, this.y).setRotation(this.rot); }
}
/** Freccia che indica dove agire: discreta, sempre uguale. */
const point = (s: GameScene, x: number, y: number, col = 0xffe9b0) => { const g = s.fx.gN, q = y - 52 + Math.sin(s.time.now / 160) * 5; g.fillStyle(0x12081f, 0.9).fillTriangle(x - 17, q - 15, x + 17, q - 15, x, q + 9); g.fillStyle(col, 1).fillTriangle(x - 11, q - 11, x + 11, q - 11, x, q + 3); };
const dots = (s: GameScene, x: number, y: number, n: number, lit: boolean) => { const g = s.fx.gN, P = [[], [[0, 0]], [[-5, 0], [5, 0]], [[0, -5], [-5.5, 4], [5.5, 4]], [[-5, -5], [5, -5], [-5, 5], [5, 5]]][n]; g.fillStyle(lit ? 0xffffff : 0xffc25c, 1); for (const [a, b] of P) g.fillCircle(x + a, y + b, 3.4); };
const cheer = (s: GameScene, x: number, y: number, col: string) => { s.fx.ring(x, y, 80, col, 0.3, 9); s.fx.burst(x, y, { n: 9, tex: 'streak', col: [col, '#ffffff'], sp: [80, 260], s0: 0.5, stretch: true, life: [0.2, 0.4] }); };

/** Enigma di un livello: un cancello chiuso e un gesto da capire per aprirlo. */
export class Puzzle {
  done = false; active = false; n = 0; need = 1; t = 0; idle = 0; nodes: Nodo[] = []; aux: Nodo | null = null; end: Nodo | null = null; gate!: Phaser.GameObjects.Image; gx = 0; x0 = 0; x1 = 0; step = 0; timer = 0; run = false; seq: number[] = []; play = -1; path: { x: number; y: number }[] = []; home = 0; text: string; shown = '';
  constructor(public s: GameScene, public kind: string, sp: { t: string; x: number; y: number }[], seed: number) {
    const r = rng(seed * 77 + 5), g = sp.find((q) => q.t === 'N')!, V = sp.filter((q) => q.t === 'V').sort((a, b) => a.x - b.x || a.y - b.y), Z = sp.find((q) => q.t === 'Z'), H = sp.find((q) => q.t === 'H'), mk = (q: { x: number; y: number }, k: string, oy?: number) => new Nodo(s, q.x, oy === 0.5 ? q.y - 24 : q.y, k, oy); this.gx = g.x; this.text = TXT[kind]; this.need = V.length;
    this.gate = s.add.image(g.x, g.y, 'o-bars').setOrigin(0.5, 1).setScale(0.62, 0.78).setDepth(18);
    const K: Record<string, [string, number?]> = { lanterne: ['lume0'], lanterne2: ['lume0'], leve: ['leva0'], sigilli: ['sigillo', 0.5], specchi: ['specchio', 0.5], sfera: ['sfera', 0.5], stelle: ['stella', 0.5], bersaglio: ['bersaglio', 0.5], interruttori: ['lume0'], fiamma: ['braciere1'], campane: ['campana'] }; this.nodes = V.map((q) => mk(q, ...K[kind]));
    if (Z) this.aux = mk(Z, kind === 'specchi' ? 'fonte' : kind === 'fiamma' ? 'braciere1' : 'campana', kind === 'specchi' ? 0.5 : undefined); if (H) this.end = kind === 'sfera' ? new Nodo(s, H.x, H.y + 4, 'nido', 0.68, 21) : mk(H, kind === 'specchi' ? 'occhio0' : 'braciere0', kind === 'specchi' ? 0.5 : undefined);
    if (kind === 'sigilli') { const o = V.map((_, i) => i + 1); do o.sort(() => r() - 0.5); while (o.every((v, i) => v === i + 1)); this.nodes.forEach((q, i) => (q.n = o[i])); }
    if (kind === 'specchi') { this.nodes.forEach((q) => { q.n = 0; }); this.need = 1; this.trace(); for (let k = 0; k < 6 && (this.lit() || k === 0); k++) this.nodes.forEach((q) => { q.n = r() < 0.5 ? 1 : 0; this.trace(); }); }
    if (kind === 'interruttori') { this.nodes.forEach((q, i) => (q.on = i % 2 === 1 && V.length > 3)); } if (kind === 'sfera') { this.need = 1; this.home = V[0].x; this.nodes[0].y = V[0].y - 28; this.nodes[0].im.setDepth(23); } if (kind === 'fiamma') this.need = 1; if (kind === 'stelle') this.nodes.forEach((q) => q.im.setVisible(false));
    if (kind === 'campane') { const L = 3 + (seed % 3 ? 1 : 0); while (this.seq.length < L) { const k = Math.floor(r() * V.length); if (k !== this.seq[this.seq.length - 1]) this.seq.push(k); } this.need = L; }
  }
  /** Dopo un santuario già acceso il cancello alle spalle è aperto. */
  skip() { this.done = true; this.gate.setVisible(false); this.nodes.forEach((q) => { q.on = true; if (this.kind.startsWith('lanterne') || this.kind === 'interruttori') q.tex('lume1'); if (this.kind === 'leve') q.tex('leva1'); if (this.kind === 'stelle') q.im.setVisible(false); }); }
  private good(q: Nodo) { q.bump(); cheer(this.s, q.x, q.cy, this.s.wd.sun); sfx('check'); vibrate(14); this.idle = 0; }
  private bad(q: Nodo) { q.bump(); sfx('deny'); vibrate(30); this.s.fx.text(q.x, q.cy - 40, 'da capo', '#ff8a9a', 1.1); }
  private solve() { if (this.done) return; const s = this.s; this.done = true; this.n = this.need; sfx('win'); vibrate([20, 40, 40]); s.fx.ring(this.gx, s.hero.y - 60, 200, s.wd.sun, 0.5, 16); s.fx.shake(6); s.tweens.add({ targets: this.gate, scaleY: 0, duration: 420, ease: 'Back.in', onComplete: () => this.gate.setVisible(false) }); s.pay(this.gx - 40, s.hero.y - 60, 8); s.limit(); bus.emit('quest', null); bus.emit('solved'); this.shown = ''; }
  poke(x: number, y: number, w: number, h: number, dir: number, disc: boolean) {
    if (this.done || !this.active) return; const K = this.kind; if (w > 260 && ['sigilli', 'interruttori', 'campane', 'specchi'].includes(K)) return; // un'esplosione non scombina una sequenza
    if (K === 'stelle' && this.aux!.over(x, y, w, h)) this.start();
    for (const q of this.nodes) { if (!q.over(x, y, w, h)) continue;
      switch (K) {
        case 'lanterne': if (!q.on) { q.on = true; q.tex('lume1'); this.good(q); if (++this.n >= this.need) this.solve(); } break;
        case 'lanterne2': case 'leve': { const l = K === 'leve'; this.good(q); q.on = true; q.t = 0; q.tex(l ? 'leva1' : 'lume1'); this.n = this.nodes.filter((k) => k.on).length; if (this.n >= this.need) this.solve(); break; }
        case 'sigilli': if (q.on) break; if (q.n === this.n + 1) { q.on = true; this.good(q); if (++this.n >= this.need) this.solve(); } else { this.bad(q); this.n = 0; this.nodes.forEach((k) => (k.on = false)); } break;
        case 'specchi': q.n ^= 1; this.good(q); this.trace(); break;
        case 'interruttori': { const i = this.nodes.indexOf(q); for (const k of [i - 1, i, i + 1]) { const o = this.nodes[k]; if (o) { o.on = !o.on; o.tex(o.on ? 'lume1' : 'lume0'); o.hitT = 0.2; } } this.good(q); this.n = this.nodes.filter((k) => k.on).length; if (this.n >= this.need) this.solve(); break; }
        case 'bersaglio': if (q.on) break; if (!disc) { q.bump(); sfx('clang'); this.s.fx.text(q.x, q.cy - 40, 'serve il lancio', '#ffe9b0', 1); } else { q.on = true; q.im.setTint(0x8a7a9a); this.good(q); if (++this.n >= this.need) this.solve(); } break;
        case 'sfera': q.cool = 0.16; q.vx = dir * (disc ? 260 : 330); sfx('clang'); cheer(this.s, q.x, q.y, this.s.wd.sun); this.idle = 0; break;
        case 'campane': { if (this.play >= 0) break; const i = this.nodes.indexOf(q); q.bump(); sfx(('nota' + i) as 'chime'); cheer(this.s, q.x, q.cy, this.s.wd.sun); this.idle = 0; if (this.seq[this.n] === i) { if (++this.n >= this.need) this.solve(); } else { this.n = 0; this.bad(q); this.play = 0; this.timer = 0.9; } break; }
      }
      if (this.done) return;
    }
  }
  private start() { if (this.run) return; this.run = true; this.timer = 6 + this.nodes.length * 1.5; this.n = 0; this.nodes.forEach((q) => { q.on = false; q.im.setVisible(true); }); this.aux!.bump(); sfx('chime'); this.good(this.aux!); }
  private lit() { const e = this.end!, l = this.path[this.path.length - 1]; return l.x === e.x && l.y === e.y; }
  /** La luce va dritta, gira sugli specchi e si ferma sull'occhio. */
  private trace() {
    let x = this.aux!.x, y = this.aux!.y, dx = 1, dy = 0; this.path = [{ x, y }]; for (let k = 0; k < 8; k++) { let best: Nodo | null = null, bd = 1e9; for (const q of [...this.nodes, this.end!]) { const d = dx ? (q.x - x) * dx : (q.y - y) * dy; if (d > 4 && Math.abs(dx ? q.y - y : q.x - x) < 8 && d < bd) { bd = d; best = q; } } if (!best) { this.path.push({ x: x + dx * 420, y: y + dy * 420 }); return; } x = best.x; y = best.y; this.path.push({ x, y }); if (best === this.end) return; const s = best.n ? 1 : -1; [dx, dy] = [dy * s, dx * s]; }
  }
  goal(): Goal | null {
    const N = this.nodes, h = this.s.hero; switch (this.kind) {
      case 'lanterne': case 'lanterne2': case 'leve': { const q = N.filter((k) => !k.on).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; return q && { x: q.x, y: q.cy, act: 'colpisci' }; }
      case 'sigilli': { const q = N.find((k) => k.n === this.n + 1)!; return q && { x: q.x, y: q.cy, act: 'colpisci' }; }
      case 'bersaglio': { const q = N.find((k) => !k.on); return q ? { x: q.x, y: q.cy, act: 'lancia' } : null; }
      case 'campane': { if (this.play >= 0) return null; const q = N[this.seq[this.n]]; return { x: q.x, y: q.cy, act: 'colpisci' }; }
      case 'stelle': { if (!this.run) return { x: this.aux!.x, y: this.aux!.cy, act: 'colpisci' }; const q = N.find((k) => !k.on); return q ? { x: q.x, y: q.cy, act: 'tocca' } : null; }
      case 'fiamma': return this.run ? { x: this.end!.x, y: this.end!.cy, act: 'tocca' } : { x: this.aux!.x, y: this.aux!.cy, act: 'tocca' };
      case 'sfera': { const q = N[0]; return { x: q.x, y: q.y, act: 'colpisci', dir: sign(this.end!.x - q.x) }; }
      case 'interruttori': { const L = N.length; for (let m = 0; m < 1 << L; m++) { const o = N.map((q) => q.on); for (let i = 0; i < L; i++) if (m >> i & 1) for (const k of [i - 1, i, i + 1]) if (k >= 0 && k < L) o[k] = !o[k]; if (o.every(Boolean)) { const i = N.findIndex((_, k) => m >> k & 1); return i < 0 ? null : { x: N[i].x, y: N[i].cy, act: 'colpisci' }; } } return null; }
      default: { const was = N.map((q) => q.n); let r: Goal | null = null; for (let m = 0; m < 1 << N.length && !r; m++) { N.forEach((q, i) => (q.n = m >> i & 1)); this.trace(); if (this.lit()) { const i = was.findIndex((v, k) => v !== (m >> k & 1)); if (i >= 0) r = { x: N[i].x, y: N[i].cy, act: 'colpisci' }; } } N.forEach((q, i) => (q.n = was[i])); this.trace(); return r; }
    }
  }
  /** Le frecce compaiono quando servono: mai per dare la soluzione, solo per dire dove guardare. */
  private hint() { const s = this.s; if (this.idle < 7) return; for (const q of this.kind === 'stelle' && !this.run ? [this.aux!] : this.kind === 'fiamma' ? [this.run ? this.end! : this.aux!] : this.nodes) if (!q.on) point(s, q.x, q.cy - 12); }
  update(dt: number, ws: number) {
    const s = this.s, h = s.hero, v = s.view; if (this.x1 < v.x - 60 || this.x0 > v.x + v.w + 60) return; for (const q of this.nodes) q.tick(dt); this.aux?.tick(dt); this.end?.tick(dt); const g = s.fx.gA, N = s.fx.gN, c = hex(s.wd.sun);
    const inside = h.x > this.x0 - 40 && h.x < this.gx + 10; if (!this.done && inside !== this.active) { this.active = inside; if (!inside) { bus.emit('quest', null); this.shown = ''; } else { this.idle = 0; if (this.kind === 'campane') { this.play = 0; this.timer = 1.4; } } }
    if (this.active && !this.done) { const k = `${this.n}/${this.need}`; if (k !== this.shown) { this.shown = k; bus.emit('quest', { text: this.text, n: this.n, need: this.need }); } this.idle += dt; if (s.state !== 'play') this.idle = 0; }
    switch (this.kind) {
      case 'lanterne2': case 'leve': if (this.done) break; for (const q of this.nodes) if (q.on) { const T = this.kind === 'leve' ? 7 : 9; N.fillStyle(0x12081f, 0.85).fillRect(q.x - 22, q.cy - 48, 44, 8); N.fillStyle(c, 1).fillRect(q.x - 20, q.cy - 46, 40 * Math.max(0, 1 - q.t / T), 4); if (q.t > T) { q.on = false; q.tex(this.kind === 'leve' ? 'leva0' : 'lume0'); sfx('back'); this.n = this.nodes.filter((k) => k.on).length; } } break;
      case 'sigilli': for (const q of this.nodes) { if (q.on) { s.fx.put('corona', q.x, q.y, s.wd.sun, 48, { rot: q.t, a: 0.8 }); } dots(s, q.x, q.y, q.n, q.on); } break;
      case 'specchi': { for (const q of this.nodes) { const to = q.n ? 0.785 : -0.785; q.rot += (to - q.rot) * Math.min(1, dt * 14); } if (this.active || this.done) { g.lineStyle(9, c, 0.35); for (let i = 1; i < this.path.length; i++) { const a = this.path[i - 1], b = this.path[i]; g.lineStyle(10, c, 0.3).lineBetween(a.x, a.y, b.x, b.y); g.lineStyle(3.5, 0xffffff, 0.95).lineBetween(a.x, a.y, b.x, b.y); } if (!this.done && this.lit()) { this.end!.tex('occhio1'); this.timer += dt; if (this.timer > 0.45) this.solve(); } else if (!this.done) { this.timer = 0; this.end!.tex('occhio0'); } } break; }
      case 'sfera': { const q = this.nodes[0], e = this.end!; if (this.done) { q.x += (e.x - q.x) * Math.min(1, dt * 12); q.y = e.y - 30; break; } if (h.m.dodge > 0 && q.near(44, 60) && q.cool <= 0) { q.vx = h.facing * 300; q.cool = 0.25; } const nx = q.x + q.vx * dt * ws; if (s.phys.solidAt(nx + sign(q.vx) * 28, q.y)) { q.vx *= -0.45; } else q.x = nx; q.vx *= Math.exp(-1.5 * dt); if (Math.abs(q.vx) < 9) q.vx = 0; q.vy += 1700 * dt; const f = s.floorAt(q.x, q.y); if (q.y + 28 + q.vy * dt >= f && f < 13 * TILE) { q.y = f - 28; q.vy = 0; } else q.y += q.vy * dt; q.rot += (q.vx * dt) / 28; if (Math.abs(q.x - e.x) < 20 && q.y > e.y - 60 && Math.abs(q.vx) < 420) this.solve(); if (q.y > 15 * TILE || q.x > this.gx - 34 || q.x < this.x0 - 200) { q.x = this.home; q.y = 11 * TILE - 28; q.vx = q.vy = 0; q.bump(); } break; }
      case 'stelle': if (!this.run || this.done) break; this.timer -= dt; N.fillStyle(0x12081f, 0.85).fillRect(h.x - 32, h.y - 118, 64, 9); N.fillStyle(c, 1).fillRect(h.x - 30, h.y - 116, 60 * Math.max(0, this.timer / (6 + this.nodes.length * 1.5)), 5); for (const q of this.nodes) { q.rot = Math.sin(q.t * 3) * 0.25; if (!q.on && h.alive && q.near(40, 62)) { q.on = true; q.im.setVisible(false); this.good(q); if (++this.n >= this.need) this.solve(); } } if (!this.done && this.timer <= 0) { this.run = false; this.n = 0; this.nodes.forEach((q) => q.im.setVisible(false)); sfx('deny'); s.fx.text(h.x, h.y - 120, 'tempo scaduto', '#ff8a9a', 1.1); } break;
      case 'bersaglio': for (const q of this.nodes) if (!q.on) s.fx.put('urto', q.x, q.y, s.wd.sun, 34 + Math.sin(q.t * 5) * 4, { a: 0.6 }); break;
      case 'fiamma': { const a = this.aux!, e = this.end!; if (this.done) { e.tex('braciere1'); break; } if (!this.run && h.alive && a.near(46)) { this.run = true; this.step = h.hits; this.good(a); a.tex('braciere0'); } if (this.run) { const x = h.x - h.facing * 6, y = h.y - 116 + Math.sin(this.idle * 5) * 4; s.fx.put('lampo', x, y, '#ffb03a', 44, { rot: a.t * 2 }); s.fx.put('lampo', x, y, '#ffffff', 24, { rot: -a.t * 3 }); if (Math.random() < 0.6) s.fx.burst(x, y, { n: 1, tex: 'glow', col: ['#ffb03a', '#ff7b3a'], ang: -1.57, spread: 0.7, sp: [30, 110], s0: 0.6, life: [0.25, 0.5] }); if (h.hits > this.step) { this.run = false; a.tex('braciere1'); sfx('deny'); s.fx.text(h.x, h.y - 120, 'la fiamma si è spenta', '#ff8a9a', 1.1); } else if (e.near(46)) { this.good(e); this.solve(); } } break; }
      case 'campane': if (this.done || !this.active) break; if (this.play >= 0) { this.timer -= dt; if (this.timer <= 0) { if (this.play < this.seq.length) { const i = this.seq[this.play++], q = this.nodes[i]; q.bump(); q.cool = 0; sfx(('nota' + i) as 'chime'); s.fx.ring(q.x, q.cy, 90, s.wd.sun, 0.4, 12); this.timer = 0.62; } else { this.play = -1; this.idle = 0; } } } else if (this.idle > 6 && !this.n) { this.play = 0; this.timer = 0.3; } break;
    }
    if (this.active && !this.done && this.play < 0 && s.state === 'play') this.hint();
  }
}

/** Prova di un custode: finché non la superi il suo velo ferma quasi tutti i colpi. */
const T7 = 9, LAMPX = [250, 672, 1094];
const WHAT: Record<number, string> = { 1: 'Stai sotto il segno, poi scansati: i fulmini devono cadere sui due gong', 2: 'Fallo saltare sulla lastra incrinata', 3: 'Colpisci le bombe inesplose e rispediscile a Volterra', 4: 'Colpisci i sigilli in ordine: uno, due, tre punti', 5: 'Attraversa i nastri con lo Scatto per tagliarli', 6: 'Raccogli tre schegge di stella', 7: 'Accendi le tre lanterne insieme', 8: 'Colpisci una leva quando Morsa è sotto l’ancora', 9: 'Resta nella luce finché la clessidra è piena', 10: 'Colpisci la stella e falla rotolare fra le fauci di Mawra' };
export class Trial {
  n = 0; need = 1; up = false; kind = 0; nodes: Nodo[] = []; t = 0; mark = 2; mx = 0; lock = false; ax = 672; ay = -40; drop = 0; fill = 0; zx = 672; hx = 0; shown = ''; ball: Nodo | null = null; idle = 0;
  constructor(public s: GameScene, public b: Boss) { this.hx = s.hero.x; }
  private get F() { return this.b.floorY; }
  /** Il velo si richiude: si ricomincia, con gli oggetti in posti nuovi dove serve. */
  arm() {
    this.wipe(); this.up = true; this.n = 0; this.t = 0; this.idle = 0; this.fill = 0; this.mark = 1.6; this.lock = false; const id = this.b.id, k = (this.kind = id === 11 ? [4, 7, 9][this.b.phase - 1] : id), F = this.F, s = this.s, add = (x: number, y: number, key: string, oy?: number, d?: number) => { const q = new Nodo(s, x, y, key, oy, d); this.nodes.push(q); return q; };
    this.need = { 1: 2, 2: 1, 3: 2, 4: 3, 5: 3, 6: 3, 7: 3, 8: 1, 9: 1, 10: 1 }[k] ?? 1;
    if (k === 1) for (const x of [340, 1004]) add(x, F, 'gong', 0.947, 14); if (k === 2) { const x = pick([300, 672, 1044].filter((q) => Math.abs(q - this.b.x) > 160)); add(x, F + 1, 'lastra', 0.3, 22); }
    if (k === 4) { const up = id === 4 || id === 11 ? 384 : F, sp = [[288, up], [672, id === 11 ? 288 : up], [1056, up], [480, F], [864, F]].sort(() => Math.random() - 0.5).slice(0, 3); sp.forEach(([x, y], i) => (add(x, y - 48, 'sigillo', 0.5, 24).n = i + 1)); }
    if (k === 6) this.shard(); if (k === 7) for (const x of LAMPX) add(x, F, 'lume0', undefined, 24); if (k === 8) for (const x of [168, 1176]) add(x, F, 'leva0', undefined, 24); if (k === 10) this.roll(); this.tell(true);
  }
  private wipe() { this.nodes.forEach((q) => q.im.destroy()); this.nodes = []; this.ball?.im.destroy(); this.ball = null; this.s.lamps = this.s.lamps.filter((l) => l.r !== 233); }
  destroy() { this.wipe(); this.up = false; bus.emit('quest', null); }
  private shard() { const s = this.s, x = clamp(this.s.hero.x + pick([-1, 1]) * (220 + Math.random() * 260), 150, 1190); this.nodes.forEach((q) => q.im.destroy()); const q = new Nodo(s, x, this.F - 60 - Math.random() * 190, 'stella', 0.5, 40); this.nodes = [q]; s.fx.ring(q.x, q.y, 90, '#ffe9b0', 0.4, 9); }
  private roll() { const x = this.b.x > this.s.mid() ? 330 : 1010; this.ball?.im.destroy(); this.ball = new Nodo(this.s, x, this.F - 28, 'sfera', 0.5, 34); this.s.fx.explode(x, this.F - 30, 60, '#e24bff'); }
  private tell(force = false) { const k = this.n + '/' + this.need; if (force || k !== this.shown) { this.shown = k; bus.emit('quest', { text: WHAT[this.kind], n: this.n, need: this.need, boss: true }); } }
  private step(x: number, y: number) { if (!this.up) return; this.n++; this.idle = 0; cheer(this.s, x, y, this.s.wd.sun); this.s.fx.bolt(x, y, this.b.x, this.b.y - this.b.h / 2, this.s.wd.sun, 6, 0.3); sfx('check'); vibrate(20); if (this.n >= this.need) this.win(); else this.tell(); }
  private win() { this.up = false; this.b.openT = 1; /* fino alla caduta il velo non deve riaccendersi */ this.n = this.need; this.tell(true); const s = this.s; s.later(0.18, () => { if (!this.b.dead) this.b.open(); }); }
  /** Ogni atterraggio pesante passa di qui: la lastra cede solo sotto il gigante. */
  landed(x: number) { if (!this.up || this.kind !== 2) return; const q = this.nodes[0]; if (Math.abs(q.x - x) < 104) { q.im.setVisible(false); this.s.fx.burst(q.x, q.y, { n: 24, tex: 'shard', col: ['#ffb03a', this.s.wd.ground], add: false, ang: -1.57, spread: 2.4, sp: [240, 700], g: 1200, s0: 0.6, s1: 0.2, vr: 10, r: 60, life: [0.5, 1] }); this.step(q.x, q.y - 20); } }
  /** Una bomba rispedita al mittente è arrivata a segno. */
  returned() { if (this.kind === 3) this.step(this.b.x, this.b.y - 60); }
  poke(x: number, y: number, w: number, h: number, dir: number) {
    if (!this.up || (w > 260 && this.kind === 4)) return; const s = this.s;
    if (this.kind === 3) for (const p of s.shots) if (p.o.rip && !p.hero && p.x > x - 24 && p.x < x + w + 24 && p.y > y - 24 && p.y < y + h + 24) { const a = Math.atan2(this.b.y - 60 - p.y, this.b.x - p.x); p.vx = Math.cos(a) * 760; p.vy = Math.sin(a) * 760; p.t = 0; p.hit.clear(); p.o = { ...p.o, hero: true, g: 0, homing: 9, bounce: 0, wall: false, life: 2, dmg: 30 }; s.hitstop = 0.06; s.fx.impact(p.x, p.y, '#ffb03a', 0.1); sfx('clang'); vibrate(20); }
    if (this.ball && this.ball.over(x, y, w, h)) { const q = this.ball; q.cool = 0.16; q.vx = dir * 620; cheer(s, q.x, q.y, '#e24bff'); sfx('clang'); }
    for (const q of this.nodes) { if (!this.up || !q.over(x, y, w, h)) continue;
      if (this.kind === 4 && !q.on) { if (q.n === this.n + 1) { q.on = true; q.bump(); this.step(q.x, q.y); } else { q.bump(); this.n = 0; this.nodes.forEach((k) => (k.on = false)); sfx('deny'); s.fx.text(q.x, q.y - 40, 'da capo', '#ff8a9a', 1.1); this.tell(); } }
      else if (this.kind === 7) { q.bump(); q.t = 0; if (!q.on) { q.on = true; q.tex('lume1'); s.lamps.push({ x: q.x, y: q.y - 56, r: 233 }); sfx('check'); cheer(s, q.x, q.cy, s.wd.sun); this.idle = 0; this.n = this.nodes.filter((k) => k.on).length; if (this.n >= this.need) this.win(); else this.tell(); } }
      else if (this.kind === 8 && this.drop <= 0) { q.bump(); this.drop = 0.001; this.nodes.forEach((k) => k.tex('leva1')); sfx('gate'); this.idle = 0; }
    }
  }
  /** Dove andare e cosa fare: guida la freccia sullo schermo e i collaudi automatici. */
  goal(): Goal | null {
    if (!this.up) return null; const h = this.s.hero, F = this.F, near = (a: Nodo[]) => a.sort((p, q) => Math.abs(p.x - h.x) - Math.abs(q.x - h.x))[0];
    switch (this.kind) {
      case 1: { const q = near(this.nodes.filter((k) => !k.on)); if (!q) return null; return this.lock && Math.abs(h.x - this.mx) < 90 ? { x: this.mx + (this.mx > 672 ? -170 : 170), y: F, act: 'evita' } : { x: q.x, y: F - 60, act: 'stai' }; }
      case 2: { const q = this.nodes[0], b = this.b; return b.air && Math.abs(q.x - h.x) < 150 ? { x: q.x + (q.x > 672 ? -260 : 260), y: F, act: 'evita' } : { x: q.x, y: F - 20, act: 'stai' }; }
      case 3: { const p = this.s.shots.filter((k) => k.o.rip && !k.hero).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; return p ? { x: p.x, y: p.y, act: 'colpisci' } : null; }
      case 4: { const q = this.nodes.find((k) => k.n === this.n + 1); return q ? { x: q.x, y: q.y, act: 'colpisci' } : null; }
      case 5: { const q = near(this.nodes.filter((k) => !k.on)); return q ? { x: q.x, y: F - 40, act: 'scatta' } : null; }
      case 6: { const q = this.nodes[0]; return q ? { x: q.x, y: q.y, act: 'tocca' } : null; }
      case 7: { const q = near(this.nodes.filter((k) => !k.on)); return q ? { x: q.x, y: q.cy, act: 'colpisci' } : null; }
      case 8: { const v = Math.cos(this.t * 0.8) > 0 ? 1 : -1, due = Math.abs(this.ax + v * 34 - this.b.x) < 80 && this.drop <= 0, q = near([...this.nodes]); return due ? { x: q.x, y: q.cy, act: 'colpisci' } : { x: q.x + (q.x < 672 ? 46 : -46), y: F, act: 'stai' }; }
      case 9: return { x: this.zx, y: F - 40, act: 'stai' };
      case 10: { const q = this.ball; return q ? { x: q.x, y: q.y, act: 'colpisci', dir: sign(this.b.x - q.x) } : null; }
    } return null;
  }
  update(dt: number) {
    if (!this.up) return; const s = this.s, h = s.hero, F = this.F, g = s.fx.gA, N = s.fx.gN, c = hex(s.wd.sun), play = s.state === 'play'; this.t += dt; if (play) this.idle += dt; for (const q of this.nodes) q.tick(dt);
    switch (this.kind) {
      case 1: { for (const q of this.nodes) { if (q.on) { s.fx.put('corona', q.x, q.y - 68, '#ffe04a', 74, { rot: q.t * 2 }); } else if (this.idle > 4) point(s, q.x, q.y - 120); } if (this.b.ghost && !this.mark) break; this.mark -= dt; if (this.mark < 1.5 && this.mark > 0) { if (this.mark > 0.55) this.mx = h.x; else if (!this.lock) { this.lock = true; sfx('allerta'); } const k = 1 - this.mark / 1.5; g.lineStyle(3, 0xffe04a, 0.5 + k * 0.5).lineBetween(this.mx, F - 640, this.mx, F); s.fx.put('urto', this.mx, F - 4, this.lock ? '#ffffff' : '#ffe04a', 78 - k * 34, { sy: 0.3 }); } if (this.mark <= 0) { this.mark = 3.1; this.lock = false; s.addZone(new Zone(s, this.mx, F, { style: 'fulmine', col: '#ffe04a', life: 0.14, w: 84, dmg: this.b.dmg })); const q = this.nodes.find((k) => !k.on && Math.abs(k.x - this.mx) < 78); if (q) { q.on = true; q.bump(); q.im.setTint(0xfff2a0); this.step(q.x, q.y - 68); } } break; }
      case 2: { const q = this.nodes[0]; s.fx.put('urto', q.x, F, '#ffb03a', 92 + Math.sin(this.t * 5) * 7, { sy: 0.24, a: 0.9 }); point(s, q.x, F - 12, 0xffb03a); break; }
      case 3: for (const p of s.shots) if (p.o.rip && !p.hero) { s.fx.put('urto', p.x, p.y, '#ffe04a', 36 + Math.sin(this.t * 14) * 5, { a: 1 }); point(s, p.x, p.y, 0xffe04a); } break;
      case 4: for (const q of this.nodes) { if (q.on) s.fx.put('corona', q.x, q.y, s.wd.sun, 48, { rot: q.t }); else s.fx.put('urto', q.x, q.y, q.n === this.n + 1 ? '#ffffff' : s.wd.sun, 38, { a: q.n === this.n + 1 ? 0.55 + 0.45 * Math.sin(this.t * 6) : 0.25 }); dots(s, q.x, q.y, q.n, q.on); } break;
      case 5: { if (!this.nodes.length) for (const x of [400, 672, 944]) { const q = new Nodo(s, x, F - 250, 'hook', 0.5, 24); this.nodes.push(q); } const a = this.hx, b = h.x, fast = h.m.dodge > 0 || h.zipT > 0 || h.castPose === 'dash' && h.castT > 0; for (const q of this.nodes) { if (q.on) continue; const w = Math.sin(this.t * 2 + q.x) * 9; N.lineStyle(9, 0x12081f, 0.9).lineBetween(q.x, F - 700, q.x + w, F - 250); N.lineBetween(q.x + w, F - 250, q.x, F); N.lineStyle(5, 0xff5fae, 1).lineBetween(q.x, F - 700, q.x + w, F - 250); N.lineBetween(q.x + w, F - 250, q.x, F); g.lineStyle(2, 0xffffff, 0.5 + 0.4 * Math.sin(this.t * 5)).lineBetween(q.x + w, F - 250, q.x, F); if (this.idle > 4) point(s, q.x, F - 90, 0xff9fd0); if (play && (a - q.x) * (b - q.x) <= 0 && a !== b) { if (fast || Math.abs(b - a) > 60) { q.on = true; q.im.setVisible(false); s.fx.slash(q.x, h.y - 44, 90, -1.5, 1.5, h.facing, '#ff5fae', 0.25, 0.5); sfx('lama'); this.step(q.x, h.y - 60); } else if (q.cool <= 0) { q.cool = 1.2; h.b.vx *= 0.3; s.fx.text(q.x, h.y - 110, 'serve lo Scatto', '#ff9fd0', 1); } } } break; }
      case 6: { const q = this.nodes[0]; if (!q) break; q.rot = Math.sin(q.t * 3) * 0.3; s.fx.put('corona', q.x, q.y, '#ffe9b0', 44 + Math.sin(q.t * 6) * 5, { rot: q.t }); if (this.idle > 3) point(s, q.x, q.y); if (play && q.near(44, 66)) { this.step(q.x, q.y); if (this.up) this.shard(); else { q.im.setVisible(false); } } else if (q.t > 6.5) this.shard(); break; }
      case 7: for (const q of this.nodes) if (q.on) { N.fillStyle(0x12081f, 0.85).fillRect(q.x - 22, q.cy - 52, 44, 8); N.fillStyle(c, 1).fillRect(q.x - 20, q.cy - 50, 40 * Math.max(0, 1 - q.t / T7), 4); if (q.t > T7) { q.on = false; q.tex('lume0'); s.lamps = s.lamps.filter((l) => !(l.r === 233 && l.x === q.x)); this.n--; sfx('back'); this.tell(); } } else point(s, q.x, q.cy - 14); break;
      case 8: { if (this.drop <= 0) { this.ax = 672 + Math.sin(this.t * 0.8) * 400; this.ay = F - 330; } else { this.drop += dt; const k = this.drop; if (k < 0.32) this.ay = F - 330 + 330 * (k / 0.32) ** 2; else if (this.ay < F || k - dt < 0.32) { this.ay = F; s.fx.shake(13); s.fx.dust(this.ax, F, 14); s.fx.ring(this.ax, F - 6, 170, '#9fe6ff', 0.4, 14); sfx('crush'); if (Math.abs(this.b.x - this.ax) < 112 && this.b.floorY - this.b.y < 60) { this.step(this.ax, F - 60); } } else if (k > 2) { this.ay = F - 330 * Math.min(1, (k - 2) / 0.9); if (k > 2.9) { this.drop = 0; this.t = Math.asin(clamp((this.ax - 672) / 400, -1, 1)) / 0.8; this.nodes.forEach((q) => q.tex('leva0')); } } } if (!this.ball) { this.ball = new Nodo(s, this.ax, this.ay, 'ancora', 0.947, 32); } this.ball.x = this.ax; this.ball.y = this.ay; this.ball.tick(0); N.lineStyle(7, 0x12081f, 1).lineBetween(this.ax, F - 760, this.ax, this.ay - 134); N.lineStyle(3, 0xd9702e, 1).lineBetween(this.ax, F - 760, this.ax, this.ay - 134); const on = Math.abs(this.b.x - this.ax) < 95; if (this.drop <= 0) { s.fx.put('urto', this.ax, F - 2, on ? '#ffffff' : '#9fe6ff', on ? 96 : 78, { sy: 0.2, a: on ? 1 : 0.5 }); if (on) for (const q of this.nodes) point(s, q.x, q.cy - 6); } break; }
      case 9: { this.zx = 672 + Math.sin(this.t * 0.42 + 1) * 390; const R = 104, on = play && Math.abs(h.x - this.zx) < R && F - h.y < 260; if (play) this.fill = clamp(this.fill + dt * (on ? 1 / 4 : -0.03), 0, 1); s.fx.gB.fillStyle(0x7ff0e6, on ? 0.2 : 0.1).fillPoints([{ x: this.zx - 46, y: F - 640 }, { x: this.zx + 46, y: F - 640 }, { x: this.zx + R, y: F }, { x: this.zx - R, y: F }] as never, true); s.fx.put('urto', this.zx, F - 2, '#7ff0e6', R + 8, { sy: 0.2, a: on ? 1 : 0.6 }); const y = F - 330; N.lineStyle(4, 0x12081f, 1); N.fillStyle(0x12081f, 0.9).fillRect(this.zx - 34, y - 8, 68, 15); N.fillStyle(0x7ff0e6, 1).fillRect(this.zx - 31, y - 5, 62 * this.fill, 9); if (!on && this.idle > 2) point(s, this.zx, F - 60, 0x7ff0e6); if (on) this.idle = 0; if (this.fill >= 1) this.step(this.zx, F - 100); break; }
      case 10: { const q = this.ball; if (!q) break; if (h.m.dodge > 0 && q.near(44, 60) && q.cool <= 0) { q.vx = h.facing * 520; q.cool = 0.3; } q.x += q.vx * dt; q.vx *= Math.exp(-0.75 * dt); if (q.x < 82 || q.x > 1262) { q.x = clamp(q.x, 82, 1262); q.vx *= -0.8; } q.rot += (q.vx * dt) / 28; q.tick(dt); s.fx.put('corona', q.x, q.y, '#e24bff', 52 + Math.sin(this.t * 7) * 5, { rot: this.t * 2, a: 0.85 }); if (Math.abs(q.vx) < 60) point(s, q.x, q.y, 0xf0a0ff); if (Math.abs(q.vx) > 130 && Math.abs(q.x - this.b.x) < this.b.w * 0.5 + 24 && this.b.floorY - this.b.y < 120 && !this.b.ghost) { this.s.fx.explode(q.x, q.y, 110, '#e24bff'); sfx('boom'); s.fx.shake(10); this.step(q.x, q.y); if (this.up) this.roll(); else { q.im.destroy(); this.ball = null; } } break; }
    }
    this.hx = h.x;
  }
}
export const veilTime = () => 5 + [0, 2, 4][trib(8)];

