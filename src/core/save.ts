import { bus } from './bus';
import type { Stats } from '../data/realm';
import { STATS } from '../data/powers';
export interface Settings { music: number; sfx: number; shake: boolean; vibra: boolean; quality: 'auto' | 'alta' | 'media' | 'bassa'; size: number; opacity: number; mirror: boolean; diff: 0 | 1 | 2; hints: boolean; auto: boolean }
export interface StageRec { time: number; frags: boolean[]; rank: number }
export interface Save {
  v: 1; unlocked: number; stages: Record<number, StageRec>; powers: string[]; loadout: (string | null)[]; ups: Record<string, number>;
  sparks: number; skin: string; skins: string[]; settings: Settings; current: { stage: number; check: number; frags: boolean[]; time: number; st?: Partial<Stats> } | null; seenIntro: boolean; cine: number[]; tips: string[]; combos: string[];
  fails: number[]; rev: number; chosen: boolean; grade0: number; trial: string; gift: number | null; talks: number[]; rematch: boolean[]; feats: string[]; news: string[];
  tot: { kills: number; deaths: number; time: number; serie: number; perf: number; judg: number }; stamp: number;
}
export const fresh = (): Save => ({
  v: 1, unlocked: 0, stages: {}, powers: [], loadout: [null, null, null, null], ups: {}, sparks: 0, skin: 'eclisse', skins: ['eclisse'],
  settings: { music: 0.6, sfx: 0.8, shake: true, vibra: true, quality: 'auto', size: 1, opacity: 0.85, mirror: false, diff: 1, hints: true, auto: false },
  current: null, seenIntro: false, cine: [], tips: [], combos: [],
  fails: [], rev: 7, chosen: false, grade0: 0, trial: '', gift: null, talks: Array(12).fill(0), rematch: Array(12).fill(false), feats: [], news: [],
  tot: { kills: 0, deaths: 0, time: 0, serie: 0, perf: 0, judg: 0 }, stamp: 0,
});
export let save: Save = fresh();
const DB = 'dodici-soli', ST = 'save', KEY = 'main';
let db: IDBDatabase | null = null, ready = false;
export let storage: 'IndexedDB' | 'localStorage' | 'memoria' = 'memoria';
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('bloccato'));
  setTimeout(() => no(new Error('attesa')), 2500);
});
/** Porta un salvataggio di qualunque versione a quella di oggi. */
function adopt(d: any) { const f = fresh(); save = { ...f, ...d, settings: { ...f.settings, ...d.settings }, tot: { ...f.tot, ...d.tot }, }; if (d.grade0 === undefined) legacy(d); if ((d.rev ?? 0) < 5 && save.settings.quality === 'alta') save.settings.quality = 'auto'; if ((d.rev ?? 0) < 6) stats6(d); if ((d.rev ?? 0) < 7) stats7(d); if (d.seenIntro && !d.cine) save.cine = [0]; }
export async function loadSave() {
  let d: any = null;
  try { db = await open(); d = await new Promise((ok, no) => { const q = db!.transaction(ST).objectStore(ST).get(KEY); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); setTimeout(() => no(new Error('attesa')), 2500); }); storage = 'IndexedDB'; } catch { db = null; }
  let l: any = null; try { l = JSON.parse(localStorage.getItem(DB) || 'null'); if (!db) storage = 'localStorage'; } catch { /* spazio non disponibile */ }
  // la copia più recente vince: localStorage è sincrono e sopravvive alla chiusura improvvisa
  if (l && (!d || (l.stamp ?? 0) > (d.stamp ?? 0))) d = l;
  if (d && d.v === 1) adopt(d);
  ready = true;
}
/** Fino alla quinta edizione c'erano quattro miglioramenti da quattro livelli: valgono lo stesso, su sei statistiche da dieci. */
function stats6(d: any) { const o = d.ups ?? {}, k = (v: number) => Math.min(10, Math.round((v ?? 0) * 2.5)); save.ups = { ...o, vita: k(o.vita), forza: k(o.forza), arte: k(o.forza), energia: k(o.energia), corona: k(o.corona), difesa: 0 }; save.chosen = Object.keys(save.stages).length > 0; }
/** Dalla settima edizione i potenziamenti sono quattro e più grandi: le scintille spese prima tornano tutte, una volta sola. */
function stats7(d: any) {
  const old = ['vita', 'forza', 'arte', 'difesa', 'energia', 'corona'], n = old.reduce((a, k) => a + (save.ups[k] ?? 0), 0); let back = 0; for (let l = 1; l <= n; l++) back += Math.round((45 + (l - 1) * 6.5) / 5) * 5;
  for (const k of old) delete save.ups[k]; for (const t of STATS) save.ups[t.id] = 0; save.sparks += back; save.gift = (d.tribs ?? []).find((t: unknown) => typeof t === 'number') ?? null; save.news = (save.news ?? []).filter((q) => q !== 'arena'); if (n) save.news.unshift('v' + back);
  for (const k of ['tribs', 'edicts', 'arena']) delete (save as any)[k]; save.rev = 7;
}
/** Le versioni precedenti misuravano il grado in esperienza: chi lo aveva conserva le mosse già imparate. */
function legacy(d: any) { const need = (g: number) => Math.round(110 * (g - 1) * (1 + (g - 1) * 0.21)); let g = 1; while (g < 16 && (d.xp ?? 0) >= need(g + 1)) g++; save.grade0 = Math.min(12, Math.ceil((g - 1) * 0.8)); save.news = (save.news ?? []).filter((n) => n[0] !== 'g'); delete (save as any).xp; }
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
/** Codice da copiare su un altro dispositivo, o dal browser all'app installata: su iPhone i due hanno archivi separati. */
export const exportCode = () => 'SOLI5.' + btoa(unescape(encodeURIComponent(JSON.stringify(save)))).replace(/=+$/, '');
export function importCode(t: string) {
  try {
    const m = /SOLI5\.([A-Za-z0-9+/]+)/.exec(t.replace(/\s+/g, '')); if (!m) return false; const d = JSON.parse(decodeURIComponent(escape(atob(m[1])))), n = (v: unknown, a: number, b: number) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
    if (d?.v !== 1 || !n(d.unlocked, 0, 40) || !n(d.sparks, 0, 1e7) || !Array.isArray(d.powers) || !Array.isArray(d.loadout) || typeof d.stages !== 'object') return false; const s = save.settings; adopt(d); save.settings = s; persist(true); return true;
  } catch { return false; }
}
