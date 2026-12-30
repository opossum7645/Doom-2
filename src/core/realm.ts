import { persist, rules, save } from './save';
import { FEATS, GRADES, gradeOf } from '../data/realm';
import { POWERS } from '../data/powers';

export const grade = () => gradeOf(save);
/** Vero se la mossa o il privilegio è già stato conquistato. */
export const has = (id: string) => { const i = GRADES.findIndex((g) => g.id === id); return i >= 0 && (rules.fair || grade() > i); };
export const captive = (w: number) => save.powers.includes(POWERS[w].id);
/** Un posto in più ogni quattro prigionieri. */
export const tribSlots = () => (save.powers.length >= 8 ? 3 : save.powers.length >= 4 ? 2 : 1);
/** Livello del tributo equipaggiato: 0 se non c'è, 1 alla cattura, 2 dopo la rivincita. */
export const trib = (w: number) => (rules.fair ? 0 : save.tribs.slice(0, tribSlots()).includes(w) && captive(w) ? (save.rematch[w] ? 2 : 1) : 0);
/** Quanti incontri sono disponibili con un prigioniero. */
export const talksOpen = (w: number) => (!captive(w) ? 0 : save.rematch[w] ? 3 : save.powers.length >= Math.min(12, w + 3) ? 2 : 1);
export const newTalks = () => POWERS.reduce((a, _, w) => a + (talksOpen(w) > save.talks[w] ? 1 : 0), 0);
export const arenaOpen = () => save.powers.length >= 2;
/** Le imprese compiute aspettano di essere riscosse dal giocatore. */
export const featDone = (id: string) => { const f = FEATS.find((q) => q.id === id)!; return f.get(save) >= f.need; };
export const featsReady = () => FEATS.filter((f) => !save.feats.includes(f.id) && f.get(save) >= f.need).length;
export function claim(id: string) { const f = FEATS.find((q) => q.id === id)!; if (save.feats.includes(id) || f.get(save) < f.need) return 0; save.feats.push(id); save.sparks += f.prize; persist(true); return f.prize; }
/** Sconfitte di fila contro un custode: 0, 0, +6%, +12%... fino a +30% di danni. Si azzera vincendo. */
export const studyAt = (fails: number) => 1 + Math.min(5, Math.max(0, fails - 1)) * 0.06;
export const study = (s: { boss: unknown; world: number; mode: string; kind?: number }) => (s.kind === 2 && !s.mode ? studyAt(save.fails[s.world] ?? 0) : 1);
