import { lvl, persist, save } from './save';
import { FEATS, GRADES, gradeOf } from '../data/realm';
import { advised, POWERS, STAT_COSTS, STAT_MAX, STATS } from '../data/powers';

export const grade = () => gradeOf(save);
/** Vero se la mossa del grado è già stata conquistata. */
export const has = (id: string) => { const i = GRADES.findIndex((g) => g.id === id); return i >= 0 && grade() > i; };
export const captive = (w: number) => save.powers.includes(POWERS[w].id);
/** Forza del dono: 0 se non è quello scelto, 1 quando prendi l'anima, 2 dopo aver battuto il custode una seconda volta. */
export const trib = (w: number) => (save.gift === w && captive(w) ? (save.rematch[w] ? 2 : 1) : 0);
/** Quanti incontri sono disponibili con un'anima. */
export const talksOpen = (w: number) => (!captive(w) ? 0 : save.rematch[w] ? 3 : save.powers.length >= Math.min(12, w + 3) ? 2 : 1);
export const newTalks = () => POWERS.reduce((a, _, w) => a + (talksOpen(w) > save.talks[w] ? 1 : 0), 0);
/** Le imprese compiute aspettano di essere riscosse dal giocatore. */
export const featsReady = () => FEATS.filter((f) => !save.feats.includes(f.id) && f.get(save) >= f.need).length;
export function claim(id: string) { const f = FEATS.find((q) => q.id === id)!; if (save.feats.includes(id) || f.get(save) < f.need) return 0; save.feats.push(id); save.sparks += f.prize; persist(true); return f.prize; }
/** Potenziamenti comprati finora. */
export const bought = () => STATS.reduce((a, t) => a + lvl(t.id), 0);
export const statCost = (id: string) => STAT_COSTS[lvl(id)] ?? 0;
/** Quanti potenziamenti si possono comprare subito, partendo dai meno cari. */
export const affordable = () => { const c = STATS.flatMap((t) => STAT_COSTS.slice(lvl(t.id), STAT_MAX)).sort((a, b) => a - b); let n = 0, s = save.sparks; while (n < c.length && s >= c[n]) s -= c[n++]; return n; };
export const cheapest = () => Math.min(...STATS.filter((t) => lvl(t.id) < STAT_MAX).map((t) => statCost(t.id)));
/** Il prossimo custode da battere e quanti potenziamenti mancano per arrivarci preparati. */
export const target = () => Math.min(11, Math.floor(save.unlocked / 3));
export const gap = (w: number) => advised(w) - bought();
/** Il livello che conviene rigiocare per guadagnare scintille: l'ultimo già finito, esclusi i duelli. */
export const farm = () => { for (let s = Math.min(35, save.unlocked); s >= 0; s--) if (s % 3 !== 2 && save.stages[s]) return s; return -1; };
/** Solo in Facile: ogni sconfitta di fila contro un custode dà l'8% di danni in più, fino al 64%. */
export const studyAt = (fails: number) => (save.settings.diff === 0 ? 1 + Math.min(8, Math.max(0, fails)) * 0.08 : 1);
export const study = (s: { world: number; kind?: number }) => (s.kind === 2 ? studyAt(save.fails[s.world] ?? 0) : 1);
