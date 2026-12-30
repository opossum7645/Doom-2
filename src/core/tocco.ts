/**
 * Su iPhone il doppio tocco apre la lente e seleziona il testo anche dove la selezione è vietata, e su altri telefoni ingrandisce la pagina.
 * L'unico rimedio sicuro è annullare il tocco prima che il sistema lo interpreti:
 * - fuori dai pulsanti e dagli elenchi che scorrono il tocco del sistema non serve mai (il gioco usa i pointer event);
 * - sui pulsanti si annulla solo il secondo tocco ravvicinato, e la pressione la diamo noi, così toccare in fretta funziona ancora.
 */
const FIELD = 'input,textarea,select', PRESS = 'button,a,[role=button],[data-a]', SCROLL = '.scr';
export function noLens() {
  let at = 0, lx = 0, ly = 0, twin: { id: number; x: number; y: number; el: HTMLElement | null } | null = null;
  addEventListener('touchstart', (e) => {
    const el = e.target as HTMLElement, t = e.changedTouches[0]; if (!el?.closest || el.closest(FIELD)) return;
    const near = e.timeStamp - at < 500 && Math.hypot(t.clientX - lx, t.clientY - ly) < 60; at = e.timeStamp; lx = t.clientX; ly = t.clientY;
    if (!el.closest(PRESS) && !el.closest(SCROLL)) { if (e.cancelable) e.preventDefault(); return; }
    twin = null; if (near && e.cancelable) { e.preventDefault(); twin = { id: t.identifier, x: t.clientX, y: t.clientY, el: el.closest<HTMLElement>(PRESS) }; }
  }, { passive: false, capture: true });
  addEventListener('touchend', (e) => { const w = twin; if (!w) return; for (const t of e.changedTouches) if (t.identifier === w.id) { twin = null; if (w.el && Math.hypot(t.clientX - w.x, t.clientY - w.y) < 14) w.el.click(); } }, { passive: false, capture: true });
  addEventListener('touchcancel', () => { twin = null; }, true);
  addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('selectstart', (e) => { const n = e.target as Node, el = n.nodeType === 1 ? (n as HTMLElement) : n.parentElement; if (!el?.closest(FIELD)) e.preventDefault(); });
}
