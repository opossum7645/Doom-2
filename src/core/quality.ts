import { bus } from './bus';
import { save } from './save';
/** Quattro gradini: pixel disegnati, particelle, ombre. In automatico il gioco misura sé stesso e scende (o risale) da solo. */
const STEP = [{ dpr: 2, q: 1 }, { dpr: 1.5, q: 0.75 }, { dpr: 1.15, q: 0.5 }, { dpr: 0.85, q: 0.32 }], KEY = 'soli-gradino', FIX = { alta: 0, media: 1, bassa: 3 };
const guess = () => { const n = navigator as any, c = n.hardwareConcurrency || 4, m = n.deviceMemory || 4; return c <= 4 || m <= 3 ? 1 : 0; };
let auto = (() => { try { const v = localStorage.getItem(KEY); if (v !== null && +v >= 0 && +v < 4) return +v; } catch { /* spazio negato */ } return guess(); })();
export const step = () => (save.settings.quality === 'auto' ? auto : FIX[save.settings.quality]);
export const dpr = () => Math.min(devicePixelRatio || 1, STEP[step()].dpr);
export const parts = () => STEP[step()].q;
export const lean = () => step() >= 2;
export const poor = () => step() === 3;
/** Osserva i fotogrammi mentre si gioca. Se scendere non aiuta (schermo a 30 Hz, risparmio energetico) torna dov'era e smette. */
export class Watch {
  private n = 0; private sum = 0; private slow = 0; private good = 0; private before = 0; private from = -1; private drops = 0; private locked = false; private wait = 60;
  reset() { this.n = this.sum = this.slow = 0; this.wait = 45; }
  frame(ms: number) {
    if (save.settings.quality !== 'auto' || this.locked || ms > 400) return; if (this.wait > 0) { this.wait--; return; }
    this.n++; this.sum += ms; if (ms > 25) this.slow++; if (this.n < 100) return;
    const avg = this.sum / this.n, bad = avg > 21 || this.slow > 22; this.reset();
    if (this.from >= 0 && avg > this.before * 0.94) { if (++this.drops >= 2) { this.set(this.from); this.locked = true; return; } } else if (this.from >= 0) { this.from = -1; this.drops = 0; }
    if (bad && auto < 3) { this.good = 0; if (this.from < 0) { this.from = auto; this.before = avg; } this.set(auto + 1); }
    else if (!bad && avg < 17.5 && this.slow === 0 && auto > guess() && ++this.good > 14) { this.good = 0; this.set(auto - 1); this.locked = true; }
  }
  private set(v: number) { auto = v; try { localStorage.setItem(KEY, String(v)); } catch { /* spazio negato */ } bus.emit('quality'); }
}
