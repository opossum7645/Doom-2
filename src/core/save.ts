import { bus } from './bus';
export interface Settings { music: number; sfx: number; shake: boolean; vibra: boolean; quality: 'alta' | 'media' | 'bassa'; size: number; opacity: number; mirror: boolean; diff: 0 | 1 | 2; hints: boolean }
export interface StageRec { time: number; frags: boolean[]; rank: number }
export interface Save {
  v: 1; unlocked: number; stages: Record<number, StageRec>; powers: string[]; loadout: (string | null)[]; ups: Record<string, number>;
  sparks: number; skin: string; skins: string[]; settings: Settings; current: { stage: number; check: number; frags: boolean[]; time: number } | null; seenIntro: boolean; cine: number[]; tips: string[]; combos: string[];
  tot: { kills: number; deaths: number; time: number }; stamp: number;
}
export const fresh = (): Save => ({
  v: 1, unlocked: 0, stages: {}, powers: [], loadout: [null, null, null, null], ups: {}, sparks: 0, skin: 'eclisse', skins: ['eclisse'],
  settings: { music: 0.6, sfx: 0.8, shake: true, vibra: true, quality: 'alta', size: 1, opacity: 0.85, mirror: false, diff: 1, hints: true },
  current: null, seenIntro: false, cine: [], tips: [], combos: [], tot: { kills: 0, deaths: 0, time: 0 }, stamp: 0,
});
export let save: Save = fresh();
const DB = 'dodici-soli', ST = 'save', KEY = 'main';
let db: IDBDatabase | null = null, ready = false;
export let storage: 'IndexedDB' | 'localStorage' | 'memoria' = 'memoria';
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('bloccato'));
  setTimeout(() => no(new Error('attesa')), 2500);
});
export async function loadSave() {
  let d: any = null;
  try { db = await open(); d = await new Promise((ok, no) => { const q = db!.transaction(ST).objectStore(ST).get(KEY); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); setTimeout(() => no(new Error('attesa')), 2500); }); storage = 'IndexedDB'; } catch { db = null; }
  let l: any = null; try { l = JSON.parse(localStorage.getItem(DB) || 'null'); if (!db) storage = 'localStorage'; } catch { /* spazio non disponibile */ }
  // la copia più recente vince: localStorage è sincrono e sopravvive alla chiusura improvvisa
  if (l && (!d || (l.stamp ?? 0) > (d.stamp ?? 0))) d = l;
  if (d && d.v === 1) { const f = fresh(); save = { ...f, ...d, settings: { ...f.settings, ...d.settings }, tot: { ...f.tot, ...d.tot } }; if (d.seenIntro && !d.cine) save.cine = [0]; }
  ready = true;
}
let timer = 0;
function write() {
  if (!ready) return; save.stamp = Date.now(); const copy = JSON.stringify(save);
  try { localStorage.setItem(DB, copy); } catch { /* ignora */ }
  if (db) try { db.transaction(ST, 'readwrite').objectStore(ST).put(JSON.parse(copy), KEY); } catch { /* ignora */ }
}
export function persist(now = false) { clearTimeout(timer); if (now) write(); else timer = window.setTimeout(write, 250); }
export function wipe() { const s = save.settings; save = fresh(); save.settings = s; persist(true); bus.emit('wiped'); }
addEventListener('pagehide', () => write());
document.addEventListener('visibilitychange', () => { if (document.hidden) write(); });
export const lvl = (id: string) => save.ups[id] ?? 0;
export const totalFrags = () => Object.values(save.stages).reduce((s, r) => s + r.frags.filter(Boolean).length, 0);
