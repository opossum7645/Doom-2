type Fn = (d: any) => void;
const map = new Map<string, Set<Fn>>();
/** Piccolo bus di eventi fra mondo di gioco (Phaser) e interfaccia (DOM). */
export const bus = {
  on(e: string, f: Fn) { if (!map.has(e)) map.set(e, new Set()); map.get(e)!.add(f); return () => map.get(e)!.delete(f); },
  emit(e: string, d?: any) { map.get(e)?.forEach((f) => f(d)); },
};
