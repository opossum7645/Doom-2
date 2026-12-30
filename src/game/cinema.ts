import { POWERS } from '../data/powers';
import { WORLDS } from '../data/worlds';
import { clamp, damp, hex, lerp, rand, smooth, TAU } from '../core/math';
import { bus } from '../core/bus';
import { kingTheme, playMusic, sfx, voice } from '../core/audio';
import { input } from '../core/input';
import { save } from '../core/save';
import { bossDef } from '../art/bosses';
import { dropRig } from '../art/rig';
import { Boss } from './boss';
import { GameScene } from './scene';

type Gen = Generator<number, void, void>;
export interface Film { name: string; before: number; world: number; note: string }
/** Sei scene brevi. `before` è il livello che le precede; 36 significa dopo l'ultimo custode. */
export const FILMS: Film[] = [
  { name: 'Prologo', before: 0, world: 0, note: 'Perché il re di Valdrava spegne i soli.' },
  { name: 'Il Concilio dei Soli', before: 9, world: 11, note: 'I custodi decidono di aiutarsi.' },
  { name: 'Un ospite al Concilio', before: 18, world: 11, note: 'Orvane propone un accordo.' },
  { name: 'La confessione di Clessidra', before: 27, world: 11, note: 'Una dei custodi sapeva già tutto.' },
  { name: 'Prima di Zenit', before: 33, world: 11, note: 'Zenit dice la verità.' },
  { name: 'Dodici soli spenti', before: 36, world: 11, note: 'La cosa nei soli esce allo scoperto.' },
];
/** Scene girate con lo stesso motore del gioco: stessi personaggi, stesse pose, stessa luce. */
export class CineScene extends GameScene {
  film = 0; cast = new Map<number, { b: Boss; x: number; k: number; lit: number }>(); flames: { a: number; c: string; on: number }[] = []; orbit = 0; dimK = 0; ghost = false; far = 0; done = false; advance = false; ecl = 0;
  override create(e: { stage: number }) {
    const d = e as unknown as { film: number };
    this.film = d.film; this.cast = new Map(); this.flames = []; this.orbit = 0; this.dimK = 0; this.ghost = false; this.far = 0; this.done = false; this.ecl = 0; const F = FILMS[d.film]; super.create({ stage: F.world * 3, demo: true } as never); this.advance = false; this.skip = false; input.blocked = true;
    const gone = d.film === 5 ? 12 : d.film === 0 ? 12 : F.before / 3; if (d.film > 0) { const left = Array.from({ length: 12 - gone }, (_, i) => gone + i), n = left.length; left.forEach((id, i) => { const u = n > 1 ? i / (n - 1) : 0.5, x = this.lv.width / 2 + (u - 0.5) * Math.min(860, n * 150) + (id === 11 ? 0 : 0); const b = new Boss(this, id, x, 11 * 48); b.contact = false; b.ghost = true; const k = id === 10 ? 0.62 : id === 2 ? 0.8 : 0.84; b.rig.scale = k; b.rig.root.setDepth(24 + (i % 2)); this.cast.set(id, { b, x, k, lit: 0.35 }); }); }
    this.events.once('shutdown', () => { for (const id of this.cast.keys()) dropRig(this, bossDef(id)); });
    this.hero.pose = ''; this.hero.b.x = d.film === 0 ? 330 : -400; bus.emit('film', d.film); this.cutW = 0; this.cut = [this.f0, this.f1, this.f2, this.f3, this.f4, this.f5][d.film].call(this); playMusic(F.world, 'menu');
  }
  override update(t: number, ms: number) {
    if (!this.ready) return; const dt = Math.min(ms / 1000, 0.05); super.update(t, ms); if (!this.ready) return; const g = this.fx.gA, v = this.view, n = this.fx.gB; this.bg.eclipse = damp(this.bg.eclipse, this.ecl, 2.5, dt); if (this.film === 0) { this.bg.sunX = 0.7; this.bg.sunY = 0.3; }
    if (this.film > 0) n.fillStyle(0x0a0420, 0.62).fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40);
    for (const [id, c] of this.cast) { // ognuno sotto la propria luce
      const col = hex(WORLDS[id].sun), x = c.x, F = 11 * 48; n.fillStyle(col, 0.1 + 0.2 * c.lit).fillTriangle(x, F - 620, x - 78, F, x + 78, F); n.fillStyle(col, 0.25 + 0.3 * c.lit).fillEllipse(x, F + 1, 150, 16); c.b.b.x = c.x; c.b.b.y = F - (c.b.flies ? 24 : 0); c.b.t += dt; c.b.draw(dt, 0); c.b.rig.tint(c.lit > 0.6 ? null : 0x8a7fa8);
    }
    if (this.flames.length) { const h = this.hero, cx = this.film === 0 || this.far ? h.x : this.lv.width / 2, cy = h.y - 74; this.flames.forEach((l) => { l.a += dt * 0.5; const R = lerp(420, 104, smooth(this.orbit)), x = cx + Math.cos(l.a) * R, y = cy + Math.sin(l.a) * R * 0.7 - (1 - this.orbit) * 40; g.fillStyle(hex(l.c), 0.25 * l.on).fillCircle(x, y, 22); g.fillStyle(hex(l.c), l.on).fillCircle(x, y, 8); g.fillStyle(0xffffff, l.on).fillCircle(x, y, 4); if (Math.random() < 0.3 * l.on) this.fx.burst(x, y, { n: 1, tex: 'glow', col: l.c, sp: [0, 20], s0: 0.6, life: [0.3, 0.5], a: 0.6 }); }); }
    if (this.far) { const x = v.x + v.w * 0.82, y = v.y + v.h * 0.3, q = this.far * (0.7 + 0.3 * Math.sin(this.time.now / 160)); g.fillStyle(0x7dffb0, 0.16 * q).fillCircle(x, y, 40); g.fillStyle(0x7dffb0, 0.9 * q).fillCircle(x, y, 5); }
  }
  /* ── grammatica della regia ── */
  private *say(who: number | 're' | 'coro', text: string): Gen { if (this.done) return; this.advance = false; const col = who === 're' ? '#ffb08a' : who === 'coro' ? '#f3ead8' : WORLDS[who].sun; bus.emit('say', { who: who === 're' ? 'Orvane' : who === 'coro' ? '' : WORLDS[who].boss, text, col, wait: true }); voice(who, text.length); if (typeof who === 'number') for (const [id, c] of this.cast) { c.lit = id === who ? 1 : 0.35; if (id === who) c.b.pose = text === text.toUpperCase() ? 'roar' : 'point'; else c.b.pose = 'idle'; } let t = save.settings.auto ? 1.1 + text.length * 0.052 : 1e9; yield 0.12; while (t > 0 && !this.advance && !this.done) { t -= 0.05; yield 0.05; } }
  private *beat(t: number): Gen { while (t > 0 && !this.done) { t -= 0.05; yield 0.05; } }
  private shot(x: number, y: number, z: number) { const vh = Math.min(this.scale.height / 624, this.scale.width / 620); this.focus = { x, y: y + (this.scale.height / vh / z) * 0.13 }; const p = this.scale.width < this.scale.height; this.zoomK = p ? z * 0.72 : z; }
  private on(id: number, z = 1.45) { const c = this.cast.get(id); if (c) this.shot(c.x, 11 * 48 - (id === 10 ? 100 : 84), z); }
  private *end(): Gen { bus.emit('say', null); yield 0.35; this.done = true; const n = this.film; setTimeout(() => bus.emit('filmEnd', n), 0); }
  /* ── scene ── */
  private *f0(): Gen {
    const h = this.hero; this.shot(h.x + 260, 370, 1); h.script = { x: 0.6 }; yield* this.beat(0.4); yield* this.say('coro', 'Valdrava era un piccolo regno fra le montagne. Il suo re conosceva la scienza e la magia meglio di chiunque.'); yield* this.say('coro', 'Un giorno il sole sopra Valdrava non tramontò. E nemmeno il giorno dopo.'); h.script = { x: 0 }; this.shot(h.x + 60, h.y - 84, 1.75); yield* this.beat(0.4);
    yield* this.say('re', 'Chiesi aiuto ai dodici custodi. Non venne nessuno.'); yield* this.say('re', 'Tenni le porte della città finché l’ultimo non fu uscito. Il fuoco mi prese il volto.'); h.pose = 'raise'; this.flames = POWERS.map((_, i) => ({ a: (i / 12) * TAU, c: WORLDS[i].sun, on: 1 })); this.ecl = 1; this.shot(h.x, h.y - 96, 1.35); sfx('absorb'); for (let i = 0; i < 40 && !this.done; i++) { this.orbit = i / 40; yield 0.04; } this.fx.flash('#ffb08a', 0.5); this.fx.shake(10); h.pose = 'king'; kingTheme(1);
    yield* this.say('re', 'Il mio popolo non morì. Qualcosa, dentro uno dei soli, si prese le loro anime.'); yield* this.say('re', 'Prenderò l’anima di ogni custode, e il suo potere. Quando non avrà più un sole dove nascondersi, verrò a riprendermi il mio popolo.'); yield* this.beat(0.4); yield* this.end();
  }
  private *f1(): Gen {
    const m = this.lv.width / 2; this.shot(m, 400, 0.95); yield* this.beat(0.6); yield* this.say('coro', 'Trono dello Zenit. I custodi rimasti si riuniscono.'); this.on(3); yield* this.say(3, 'Tre soli spenti in tre notti. E non sembra nemmeno stanco.'); this.on(6); yield* this.say(6, 'Chi è?'); this.on(11); yield* this.say(11, 'Orvane, re di Valdrava. Anni fa ci chiese aiuto. Nessuno di noi andò.'); this.on(5); yield* this.say(5, 'E adesso viene lui da noi. Giusto così, no?');
    this.shot(m, 400, 0.95); yield* this.say(11, 'Basta restare ognuno a casa propria. Da oggi, se uno cade, gli altri accorrono.'); for (const c of this.cast.values()) { c.lit = 1; c.b.pose = 'raise'; } sfx('corno'); this.fx.shake(8); this.fx.flash('#fff3c0', 0.35); yield* this.beat(0.7); yield* this.say('coro', 'Da ora gli altri custodi entrano nei duelli. Colpiscili prima che il cerchio si chiuda e li respingi.'); yield* this.end();
  }
  private *f2(): Gen {
    const m = this.lv.width / 2, h = this.hero; this.shot(m, 400, 1); yield* this.beat(0.4); this.on(8); yield* this.say(8, 'Siamo rimasti in sei.'); this.on(6); yield* this.say(6, 'I corpi degli altri dormono sotto i loro soli. Le anime le tiene lui, in lanterne. Perché non li ha uccisi?'); h.b.x = m - 390; h.m.facing = 1; h.rig.root.setAlpha(1); this.fx.explode(h.x, h.y - 44, 110, '#ff7b3a'); sfx('soglia'); h.pose = 'king'; this.shot(h.x + 40, h.y - 84, 1.6); yield* this.beat(0.3); yield* this.say('re', 'Perché non sono un assassino. E ho dato la mia parola: le renderò, una per una.');
    this.on(7); yield* this.say(7, 'Venire qui da solo. O sei molto sicuro di te, o non hai scelta.'); this.shot(h.x + 40, h.y - 84, 1.75); yield* this.say('re', 'In uno dei vostri soli si nasconde ciò che ha preso le anime del mio popolo. Consegnatemeli e la finiamo qui.'); this.on(11); yield* this.say(11, 'E se ti sbagliassi?'); this.shot(h.x + 40, h.y - 84, 1.75); yield* this.say('re', 'Il re di Valdrava non si sbaglia. Ma vedo che dovrò prenderli.'); this.fx.explode(h.x, h.y - 44, 120, '#ff7b3a'); sfx('soglia'); h.b.x = -500; h.cape.init = false; this.shot(m, 400, 1); yield* this.beat(0.8); yield* this.end();
  }
  private *f3(): Gen {
    const m = this.lv.width / 2; this.shot(m, 400, 1.05); yield* this.beat(0.5); this.on(9); yield* this.say(9, 'Quel re ha ragione. C’è davvero qualcosa, nei soli.'); this.on(11); yield* this.say(11, 'Da quanto lo sai?'); this.on(9); yield* this.say(9, 'Da troppo. Avevo paura di dirlo.'); this.on(10, 1.15); yield* this.say(10, 'SI MUOVE. QUI DENTRO. HA FAME DI ANIME.'); this.fx.shake(12); this.shot(m, 400, 1.05); yield* this.beat(0.5); yield* this.end();
  }
  private *f4(): Gen {
    this.on(11, 1.15); yield* this.beat(0.6); yield* this.say(11, 'Sei arrivato fin qui. Adesso ascoltami.'); this.shot(this.lv.width / 2, 400, 1); yield* this.say('re', 'Parla.'); this.on(11, 1.6); yield* this.say(11, 'La cosa che cerchi è dentro di me, e con lei le anime del tuo popolo. La trattengo a fatica. Se mi batti, esce, e da solo non basterai.'); this.ecl = 0.5; sfx('roar'); this.fx.shake(8); this.shot(this.lv.width / 2, 400, 1); yield* this.say('re', 'Basterò.'); yield* this.end();
  }
  private *f5(): Gen {
    const h = this.hero, m = this.lv.width / 2; h.b.x = m - 210; h.m.facing = 1; this.bg.eclipse = this.ecl = 1; this.orbit = 1; this.flames = POWERS.map((p, i) => ({ a: (i / 12) * TAU, c: p.color, on: 1 })); this.shot(m - 60, 400, 1); this.far = 0.0001; h.script = { x: 0.6 }; yield* this.beat(0.5); yield* this.say('coro', 'Dodici soli spenti. Quella cosa non ha più dove nascondersi.'); h.script = { x: 0 }; h.pose = ''; this.shot(h.x + 130, h.y - 130, 1.15); for (let i = 0; i < 30 && !this.done; i++) { this.far = i / 30; yield 0.05; } sfx('chime'); yield* this.say('re', 'Eccoti.'); yield* this.beat(0.5);
    yield* this.say(11, 'È più grande di quanto ricordassi. Apri le lanterne, Orvane.'); this.shot(h.x, h.y - 92, 1.6); yield* this.say('re', 'Non mi serve aiuto.'); yield* this.say(0, 'Serve a noi. L’altra volta non siamo venuti.'); h.pose = 'king'; kingTheme(1); yield* this.beat(0.8); yield* this.say('re', '…D’accordo. Combattete con me. Poi tornerete nei vostri corpi: avete la mia parola.'); this.fx.flash('#7dffb0', 0.6); this.fx.shake(10); yield* this.beat(0.8); yield* this.end(); void rand; void clamp;
  }
}
