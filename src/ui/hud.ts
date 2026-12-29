import { bus } from '../core/bus';
import { input, type Btn } from '../core/input';
import { save, persist } from '../core/save';
import { POWERS, powerById, type PowerDef } from '../data/powers';
import { WORLDS } from '../data/worlds';
import type { GameScene } from '../game/scene';
import { IC, svg } from './icons';

export const $ = <E extends HTMLElement = HTMLElement>(q: string, r: ParentNode = document) => r.querySelector(q) as E;
export const icon = (p: PowerDef) => svg(p.icon);
let touch = matchMedia('(pointer: coarse)').matches; export const isTouch = () => touch;
const K = (t: string, k: string) => (touch ? `<b>${t}</b>` : `<kbd>${k}</kbd>`);
const TIPS: Record<string, () => string> = {
  move: () => `Muovi Orvane con ${touch ? 'le frecce a sinistra' : '<kbd>A</kbd> <kbd>D</kbd> o le frecce'}`, jump: () => `${K('Salto', 'Spazio')} per saltare: tieni premuto per salire di più`, attack: () => `${K('Attacco', 'J')} per colpire: tre colpi di fila fanno più male`, double: () => `In aria, premi ancora ${K('Salto', 'Spazio')} per un secondo balzo`,
  drop: () => `Per scendere da una passerella: ${touch ? 'trascina in basso la freccia' : '<kbd>S</kbd>'} e ${K('Salto', 'Spazio')}`,
  dodge: () => `${K('Schivata', 'K')} ti rende intoccabile per un istante, anche in volo`, charge: () => `Tieni premuto ${K('Attacco', 'J')} e rilascia: parte una lancia di luce`, plunge: () => `In aria, ${touch ? 'trascina in basso la freccia' : '<kbd>S</kbd>'} e ${K('Attacco', 'J')}: schianto a terra`, crown: () => `Quando la corona è piena, ${K('Corona', 'L')} travolge tutto lo schermo`,
};
export class Hud {
  el: HTMLElement; s: GameScene | null = null; c: Record<string, HTMLElement> = {}; last: Record<string, unknown> = {}; noteT = 0; pw: HTMLElement[] = []; wasCd = [0, 0, 0, 0]; ptr = new Map<number, number>();
  constructor(root: HTMLElement, public onPause: () => void) {
    this.el = document.createElement('div'); this.el.className = 'hud'; this.el.innerHTML = `<div class="redge"></div><div class="vit"><div class="bar hp"><b></b><i></i></div><div class="bar en"><i></i></div><div class="cnt"><span>${IC.spark}<span class="sp">0</span></span><span class="fr">${IC.frag.repeat(3)}</span></div></div><button class="pz hit" aria-label="Pausa">${IC.pause}</button><div class="bossbar"><h3></h3><div class="bar"><b></b><i></i><u style="left:30%"></u><u style="left:65%"></u></div></div><div class="note" role="status"></div><div class="shout"></div>
<div class="pad hit"><div>${IC.left}</div><div>${IC.right}</div></div><div class="acts">${[0, 1, 2, 3].map((i) => `<div class="kb pw p${i} hit"></div>`).join('')}<div class="kb k-crown hit">${IC.crown}<em>L</em></div><div class="kb k-dodge hit">${IC.dodge}</div><div class="kb k-jump hit">${IC.jump}</div><div class="kb k-attack hit">${IC.attack}</div></div>`;
    root.append(this.el); for (const [k, q] of Object.entries({ hp: '.hp', en: '.en', sp: '.sp', fr: '.fr', bb: '.bossbar', bn: '.bossbar h3', bv: '.bossbar .bar', note: '.note', shout: '.shout', crown: '.k-crown', red: '.redge', pad: '.pad' })) this.c[k] = $(q, this.el); this.pw = [...this.el.querySelectorAll<HTMLElement>('.pw')];
    $('.pz', this.el).onclick = onPause; this.bindPad(); const map: [string, Btn][] = [['.k-attack', 'attack'], ['.k-jump', 'jump'], ['.k-dodge', 'dodge'], ['.k-crown', 'crown'], ['.p0', 'p0'], ['.p1', 'p1'], ['.p2', 'p2'], ['.p3', 'p3']]; for (const [q, b] of map) this.bindBtn($(q, this.el), b);
    const sw = (t: boolean) => { if (t === touch) return; touch = t; this.mode(); }; addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') sw(true); }, true); bus.on('key', () => sw(false)); this.mode();
    bus.on('stage', (s: GameScene) => this.attach(s)); bus.on('frame', (s: GameScene) => this.frame(s)); bus.on('tip', (id: string) => this.tip(id)); bus.on('hurt', () => this.kick(this.c.red, 'on')); bus.on('check', () => this.shout('Santuario acceso', 'Se cadi, riparti da qui')); bus.on('frag', (n: number) => this.shout(`Frammento ${n} di 3`)); bus.on('ambush', (on: boolean) => { this.shout(on ? 'Imboscata' : 'Via libera'); if (on && !save.tips.includes('drop')) { save.tips.push('drop'); persist(); this.tip('drop'); } }); bus.on('phase', (p: number) => this.shout(p === 3 ? 'Ultima fiamma' : 'Il sole si incrina')); bus.on('combo', (c) => this.shout(c.name, c.desc)); bus.on('nope', (i: number) => this.kick(this.pw[i], 'nope')); bus.on('crown', () => { if (!save.tips.includes('crownfull')) { save.tips.push('crownfull'); persist(); this.note(TIPS.crown(), 5); } });
  }
  mode() { input.touch = touch; this.el.classList.toggle('desk', !touch); this.last = {}; if (this.s) this.slots(); }
  private kick(e: HTMLElement, c: string) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
  private bindBtn(e: HTMLElement, b: Btn) { e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch { /* evento sintetico */ } input.down(b, 'p' + ev.pointerId); e.classList.add('on'); }); const up = (ev: PointerEvent) => { input.up(b, 'p' + ev.pointerId); e.classList.remove('on'); }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); e.addEventListener('lostpointercapture', up); }
  private bindPad() {
    const p = this.c.pad, [L, R] = [...p.children] as HTMLElement[]; let id = -1, y0 = 0; const mv = (e: PointerEvent) => { const r = p.getBoundingClientRect(), v = e.clientX < r.left + r.width / 2 ? -1 : 1, dn = e.clientY - y0 > 30; input.setAxis(dn && Math.abs(e.clientX - r.left - r.width / 2) < 14 ? 0 : v); L.classList.toggle('on', v < 0); R.classList.toggle('on', v > 0); if (dn) input.down('down', 'pad-t'); else input.up('down', 'pad-t'); };
    p.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; y0 = e.clientY; try { p.setPointerCapture(id); } catch { /* evento sintetico */ } mv(e); }); p.addEventListener('pointermove', (e) => { if (e.pointerId === id) mv(e); }); const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; input.setAxis(0); input.up('down', 'pad-t'); L.classList.remove('on'); R.classList.remove('on'); }; p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up); p.addEventListener('lostpointercapture', up);
  }
  style() { const st = save.settings, r = document.documentElement.style; r.setProperty('--ks', String(st.size)); r.setProperty('--ko', String(st.opacity)); this.el.classList.toggle('mirror', st.mirror); }
  attach(s: GameScene) { this.s = s; this.last = {}; this.show(true); this.style(); this.slots(); document.documentElement.style.setProperty('--sun', s.wd.sun); this.c.bb.classList.remove('on'); this.c.bn.textContent = WORLDS[s.world].boss; this.c.fr.style.display = s.kind === 2 ? 'none' : ''; this.c.note.classList.remove('on'); if (s.kind !== 2 && s.check < 0) this.shout(s.wd.name, s.wd.line); }
  slots() { this.pw.forEach((e, i) => { const id = save.loadout[i], p = id ? powerById(id) : null; e.innerHTML = p ? icon(p) + `<em>${i + 1}</em>` : ''; e.classList.toggle('none', !p); e.style.setProperty('--c', p?.color ?? '#f3ead8'); }); }
  show(v: boolean) { this.el.classList.toggle('on', v); if (!v) input.reset(); }
  note(h: string, t = 4) { this.c.note.innerHTML = h; this.c.note.classList.add('on'); clearTimeout(this.noteT); this.noteT = window.setTimeout(() => this.c.note.classList.remove('on'), t * 1000); }
  tip(id: string) { if (!save.settings.hints) return; if (id.startsWith('power')) { const p = POWERS[+id.slice(5)], i = save.loadout.indexOf(p.id); if (!save.powers.includes(p.id)) return; this.note(i >= 0 ? `Prova <b>${p.name}</b>${touch ? '' : ` con <kbd>${i + 1}</kbd>`}: questo tratto è fatto apposta` : `<b>${p.name}</b> qui sarebbe perfetta: equipaggiala dal menu di pausa`, 5.5); } else if (TIPS[id]) this.note(TIPS[id](), 4.6); }
  shout(t: string, sub = '') { this.c.shout.textContent = t; if (sub) { const m = document.createElement('small'); m.textContent = sub; this.c.shout.append(m); } this.kick(this.c.shout, 'on'); }
  private set(k: string, v: number, f: (v: number) => void, q = 100) { const r = Math.round(v * q) / q; if (this.last[k] !== r) { this.last[k] = r; f(r); } }
  frame(s: GameScene) {
    if (s.demo) return; const h = s.hero; this.set('hp', h.hp / h.maxHp, (v) => { this.c.hp.style.setProperty('--v', String(v)); this.c.hp.classList.toggle('low', v < 0.3); this.c.red.classList.toggle('low', v < 0.3 && v > 0); }); this.set('en', h.en / h.maxEn, (v) => this.c.en.style.setProperty('--v', String(v))); this.set('sp', save.sparks, (v) => (this.c.sp.textContent = String(v)), 1); this.set('fr', s.frags.filter(Boolean).length, (n) => [...this.c.fr.children].forEach((e, i) => e.classList.toggle('on', i < n)), 1);
    const T = h.totalT > 0; this.set('cr', T ? h.totalT / 11 : h.crown, (v) => this.c.crown.style.setProperty('--cd', String(v)), 60); this.set('cf', h.crown >= 1 || T ? 1 : 0, (v) => this.c.crown.classList.toggle('full', !!v), 1);
    this.pw.forEach((e, i) => { const id = save.loadout[i]; if (!id) return; const p = powerById(id), cd = (h.cds[id] ?? 0) / p.cd; this.set('c' + i, cd, (v) => { e.style.setProperty('--cd', String(v)); if (v === 0 && this.wasCd[i] > 0) this.kick(e, 'ready'); this.wasCd[i] = v; }, 60); this.set('d' + i, h.en < p.cost && !T ? 1 : 0, (v) => e.classList.toggle('dry', !!v), 1); });
    const b = s.boss; if (b) { this.set('bo', s.state === 'play' ? 1 : 0, (v) => this.c.bb.classList.toggle('on', !!v), 1); this.set('bh', b.hp / b.maxHp, (v) => this.c.bv.style.setProperty('--v', String(v)), 300); }
  }
}
