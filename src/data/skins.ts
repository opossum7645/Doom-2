export interface Skin { id: string; name: string; desc: string; armor: string; mask: string; trim: string; cloth: string; hem: string; glow: string; halo: 'ring' | 'rays' | 'moons' | 'thorns' | 'gear' | 'petals'; cost: number; frags: number }
export const SKINS: Skin[] = [
  { id: 'eclisse', name: 'Re Eclisse', desc: 'Lacca d’ossidiana, maschera di porcellana.', armor: '#54408a', mask: '#f3ead8', trim: '#ff9a3d', cloth: '#4a2478', hem: '#ff7b3a', glow: '#ffb84d', halo: 'ring', cost: 0, frags: 0 },
  { id: 'corallo', name: 'Principe di Corallo', desc: 'Cresciuto dove i soli tramontano in mare.', armor: '#1f5c6b', mask: '#ffd9c7', trim: '#ff6f61', cloth: '#0f3a4c', hem: '#ff8f7a', glow: '#7df0e0', halo: 'petals', cost: 400, frags: 6 },
  { id: 'inverno', name: 'Sovrano Bianco', desc: 'Un’eclissi vista attraverso la neve.', armor: '#8fa3c4', mask: '#1d2440', trim: '#e6f3ff', cloth: '#c9d8ee', hem: '#5fb4ff', glow: '#9fe0ff', halo: 'moons', cost: 700, frags: 14 },
  { id: 'ottone', name: 'Automa Reale', desc: 'Montato di notte nell’Officina Infinita.', armor: '#8a5a2b', mask: '#d9c27a', trim: '#4fd0b5', cloth: '#1f4a45', hem: '#4fd0b5', glow: '#7dffd8', halo: 'gear', cost: 1000, frags: 24 },
  { id: 'rovo', name: 'Re di Rovi', desc: 'Le spine sono cresciute da sole.', armor: '#5a1f3a', mask: '#f0c9d6', trim: '#ff4f86', cloth: '#32102a', hem: '#ff4f86', glow: '#ff8fb8', halo: 'thorns', cost: 1400, frags: 38 },
  { id: 'zenit', name: 'Tredicesimo Sole', desc: 'Quando non resta altra luce che la tua.', armor: '#f2e3bd', mask: '#2a1748', trim: '#ffb020', cloth: '#fff3d0', hem: '#ffb020', glow: '#ffffff', halo: 'rays', cost: 2200, frags: 55 },
];
