import { lvl, persist, rules, save } from './save';
import { FEATS, GRADES, gradeOf } from '../data/realm';
import { advised, levelCost, POWERS, STAT_MAX, STATS } from '../data/powers';

export const grade = () => gradeOf(save);
/** Vero se la mossa o il privilegio è già stato conquistato. */
export const has = (id: string) => { const i = GRADES.findIndex((g) => g.id === id); return i >= 0 && (rules.fair || grade() > i); };
export const captive = (w: number) => save.powers.includes(POWERS[w].id);
/** Un posto in più ogni quattro anime. */
export const tribSlots = () => (save.powers.length >= 8 ? 3 : save.powers.length >= 4 ? 2 : 1);
/** Livello del tributo equipaggiato: 0 se non c'è, 1 quando prendi l'anima, 2 dopo la rivincita. */
export const trib = (w: number) => (rules.fair ? 0 : save.tribs.slice(0, tribSlots()).includes(w) && captive(w) ? (save.rematch[w] ? 2 : 1) : 0);
/** Quanti incontri sono disponibili con un'anima. */
export const talksOpen = (w: number) => (!captive(w) ? 0 : save.rematch[w] ? 3 : save.powers.length >= Math.min(12, w + 3) ? 2 : 1);
export const newTalks = () => POWERS.reduce((a, _, w) => a + (talksOpen(w) > save.talks[w] ? 1 : 0), 0);
export const arenaOpen = () => save.powers.length >= 2;
/** Le imprese compiute aspettano di essere riscosse dal giocatore. */
export const featDone = (id: string) => { const f = FEATS.find((q) => q.id === id)!; return f.get(save) >= f.need; };
export const featsReady = () => FEATS.filter((f) => !save.feats.includes(f.id) && f.get(save) >= f.need).length;
export function claim(id: string) { const f = FEATS.find((q) => q.id === id)!; if (save.feats.includes(id) || f.get(save) < f.need) return 0; save.feats.push(id); save.sparks += f.prize; persist(true); return f.prize; }
/** Livello di Orvane: uno, più tutti i punti spesi nelle statistiche. */
export const level = () => 1 + STATS.reduce((a, t) => a + lvl(t.id), 0);
export const MAX_LEVEL = 1 + STATS.length * STAT_MAX;
export const nextCost = () => levelCost(level());
/** Ogni anima presa alza di uno il limite di ogni statistica: tre all'inizio, dieci con sette anime. */
export const statCap = () => Math.min(STAT_MAX, 3 + save.powers.length);
/** Ridistribuire è gratis: si riavranno esattamente le scintille spese. */
export const refund = () => { let s = 0; for (let l = 1; l < level(); l++) s += levelCost(l); return s; };
export function respec() { const v = refund(); for (const t of STATS) save.ups[t.id] = 0; save.sparks += v; persist(true); return v; }
/** Quanti livelli si possono comprare subito con le scintille che si hanno. */
export const affordable = () => { const room = STATS.reduce((a, t) => a + Math.max(0, statCap() - lvl(t.id)), 0); let n = 0, s = save.sparks, l = level(); while (n < room && l < MAX_LEVEL && s >= levelCost(l)) { s -= levelCost(l++); n++; } return n; };
/** Il prossimo custode da battere e quanto manca per arrivarci preparati. */
export const target = () => Math.min(11, Math.floor(save.unlocked / 3));
export const gap = (w: number) => advised(w) - level();
/** Solo in Facile: ogni sconfitta di fila contro un custode dà +8% di danni in più della precedente, fino a +64%. */
export const studyAt = (fails: number) => (save.settings.diff === 0 ? 1 + Math.min(8, Math.max(0, fails)) * 0.08 : 1);
export const study = (s: { boss: unknown; world: number; mode: string; kind?: number }) => (s.kind === 2 && !s.mode ? studyAt(save.fails[s.world] ?? 0) : 1);
