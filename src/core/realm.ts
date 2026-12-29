import { bus } from './bus';
import { persist, rules, save } from './save';
import { FEATS, GRADES, gradeOf } from '../data/realm';
import { POWERS } from '../data/powers';

export const grade = () => gradeOf(save.xp);
/** Vero se la mossa o il privilegio è già stato conquistato. */
export const has = (id: string) => { const i = GRADES.findIndex((g) => g.id === id); return i >= 0 && (rules.fair || grade() > i); };
export const captive = (w: number) => save.powers.includes(POWERS[w].id);
export const tribSlots = () => (has('posto3') ? 3 : has('posto2') ? 2 : 1);
/** Livello del tributo equipaggiato: 0 se non c'è, 1 alla cattura, 2 dopo la rivincita. */
export const trib = (w: number) => (rules.fair ? 0 : save.tribs.slice(0, tribSlots()).includes(w) && captive(w) ? (save.rematch[w] ? 2 : 1) : 0);
/** Quanti incontri sono disponibili con un prigioniero. */
export const talksOpen = (w: number) => (!captive(w) ? 0 : save.rematch[w] ? 3 : save.powers.length >= Math.min(12, w + 3) ? 2 : 1);
export const newTalks = () => POWERS.reduce((a, _, w) => a + (talksOpen(w) > save.talks[w] ? 1 : 0), 0);
export const arenaOpen = () => save.powers.length >= 2;
/** Aggiunge esperienza e mette in coda i gradi appena raggiunti. */
export function gainXp(n: number) { const g0 = grade(); save.xp += Math.round(n); const g1 = grade(); for (let g = g0; g < g1; g++) save.news.push('g' + g); if (g1 > g0) bus.emit('grade', g1); }
/** Le imprese compiute aspettano di essere riscosse dal giocatore. */
export const featDone = (id: string) => { const f = FEATS.find((q) => q.id === id)!; return f.get(save) >= f.need; };
export const featsReady = () => FEATS.filter((f) => !save.feats.includes(f.id) && f.get(save) >= f.need).length;
export function claim(id: string) { const f = FEATS.find((q) => q.id === id)!; if (save.feats.includes(id) || f.get(save) < f.need) return 0; save.feats.push(id); save.sparks += f.prize; persist(true); return f.prize; }
