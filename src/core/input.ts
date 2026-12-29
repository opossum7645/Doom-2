/** Stato dei comandi, alimentato da tastiera, gamepad e tasti touch (multitouch). */
export type Btn = 'left' | 'right' | 'down' | 'jump' | 'attack' | 'dodge' | 'crown' | 'p0' | 'p1' | 'p2' | 'p3';
const held = new Map<Btn, Set<string>>(), press = new Set<Btn>();
export let axis = 0; let touchAxis = 0;
export const input = {
  blocked: false, touch: false,
  down(b: Btn, src: string) { let s = held.get(b); if (!s) held.set(b, (s = new Set())); if (!s.size) press.add(b); s.add(src); },
  up(b: Btn, src: string) { held.get(b)?.delete(src); },
  held: (b: Btn) => !input.blocked && !!held.get(b)?.size,
  take(b: Btn) { if (input.blocked) return false; const h = press.has(b); press.delete(b); return h; },
  peek: (b: Btn) => !input.blocked && press.has(b),
  setAxis(v: number) { touchAxis = v; },
  x() { if (input.blocked) return 0; const k = (input.held('right') ? 1 : 0) - (input.held('left') ? 1 : 0); return k || touchAxis || axis; },
  flush() { press.clear(); }, reset() { press.clear(); held.clear(); touchAxis = 0; axis = 0; },
};
const KEYS: Record<string, Btn> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  KeyJ: 'attack', KeyX: 'attack', KeyK: 'dodge', ShiftLeft: 'dodge', KeyC: 'dodge', KeyL: 'crown', KeyE: 'crown', Digit1: 'p0', Digit2: 'p1', Digit3: 'p2', Digit4: 'p3', KeyU: 'p0', KeyI: 'p1', KeyO: 'p2', KeyP: 'p3',
};
export function bindKeyboard(onKey: () => void) {
  addEventListener('keydown', (e) => { const b = KEYS[e.code]; if (!b || input.blocked) return; if (!e.repeat) { input.down(b, 'k' + e.code); onKey(); } e.preventDefault(); });
  addEventListener('keyup', (e) => { const b = KEYS[e.code]; if (b) input.up(b, 'k' + e.code); });
  addEventListener('blur', () => input.reset());
}
const PAD: [number, Btn][] = [[0, 'jump'], [2, 'attack'], [1, 'dodge'], [3, 'crown'], [4, 'p0'], [5, 'p1'], [6, 'p2'], [7, 'p3'], [14, 'left'], [15, 'right'], [13, 'down']];
export function pollPad() {
  let p: Gamepad | null = null; try { p = [...(navigator.getGamepads?.() ?? [])].find(Boolean) ?? null; } catch { return; }
  if (!p) { axis = 0; return; }
  axis = Math.abs(p.axes[0]) > 0.3 ? Math.sign(p.axes[0]) : 0;
  for (const [i, b] of PAD) { const on = !!p.buttons[i]?.pressed, was = held.get(b)?.has('pad'); if (on && !was) input.down(b, 'pad'); else if (!on && was) input.up(b, 'pad'); }
}
