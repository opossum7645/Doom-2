import { persist } from './save';
/** Tutto ciò che un browser fa di testa sua e che un gioco non può permettersi. */
const ua = navigator.userAgent, mm = (q: string) => matchMedia(q).matches;
export const ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
export const android = /Android/.test(ua);
export const apk = location.hostname === 'appassets.androidplatform.net';
export const framed = (() => { try { return window.top !== window; } catch { return true; } })();
/** Misurato all'avvio: più tardi anche il semplice schermo intero risponderebbe di sì. */
export const installed = apk || (navigator as any).standalone === true || mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)');
/** I browser dentro le altre app non installano, perdono i salvataggi e spesso non hanno l'audio. */
export const inApp = !apk && /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat|Pinterest|LinkedInApp|Twitter|\bLine\/|MicroMessenger|; wv\)/i.test(ua);
const web = !framed && !apk && location.protocol.startsWith('http');

/** Il tasto Indietro torna al menu precedente invece di buttare fuori dal gioco. */
function trapBack() {
  if (!web) return; let armed = false; const arm = () => { if (!armed) { armed = true; history.pushState({ soli: 1 }, ''); } };
  addEventListener('pointerup', arm, true); // senza un gesto il browser ignora la voce aggiunta
  addEventListener('popstate', () => { if (!armed) return; armed = false; const f = (window as any).__indietro as (() => boolean) | undefined; if (f?.()) arm(); else history.back(); });
}
let lock: any = null, want = false;
/** Lo schermo non si spegne durante una partita. */
export function awake(on: boolean) { want = on; if (!on) { void lock?.release?.().catch(() => {}); lock = null; return; } if (lock || document.hidden) return; (navigator as any).wakeLock?.request('screen').then((l: any) => { if (!want) return void l.release(); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); }).catch(() => {}); }
let refused = false, asked = false;
/** Nel browser del telefono barra e notifiche rubano spazio e tocchi: si gioca a schermo intero, finché chi gioca non esce da solo. */
export function immerse() { const el = document.documentElement as any; if (!web || installed || ios || !android || refused || document.fullscreenElement || !el.requestFullscreen) return; asked = true; el.requestFullscreen({ navigationUI: 'hide' }).catch(() => { refused = true; }); }
export function guardWeb(canvas: HTMLCanvasElement) {
  trapBack(); document.addEventListener('visibilitychange', () => { if (!document.hidden && want) awake(true); }); document.addEventListener('fullscreenchange', () => { if (asked && !document.fullscreenElement) refused = true; });
  if (web) void navigator.storage?.persist?.().catch(() => {});
  // Se il sistema si riprende la scheda grafica si salva e si riparte: meglio di uno schermo nero.
  let t = 0; const again = () => { persist(true); let n = 0; try { n = +(sessionStorage.getItem('soli-grafica') || 0); sessionStorage.setItem('soli-grafica', String(n + 1)); } catch { /* spazio negato */ } if (n < 3) location.reload(); };
  canvas.addEventListener('webglcontextlost', () => { persist(true); const go = () => { if (!document.hidden) again(); else t = window.setTimeout(go, 700); }; t = window.setTimeout(go, 1500); }); canvas.addEventListener('webglcontextrestored', () => { clearTimeout(t); again(); });
}
