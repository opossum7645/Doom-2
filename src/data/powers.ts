export interface PowerDef { id: string; name: string; title: string; color: string; cd: number; cost: number; desc: string; ups: [string, string]; icon: string; eye: string }
/** Un potere per custode, nello stesso ordine dei mondi. */
export const POWERS: PowerDef[] = [
  { id: 'egida', name: 'Egida', title: 'Lo Scudo d’Avorio', color: '#ffb765', eye: '#ffd6a0', cd: 18, cost: 2, desc: 'Per sei secondi niente può ferirti: i colpi tornano indietro e chi ti tocca vola via. Alla fine lo scudo esplode.', ups: ['Dura due secondi in più', 'I colpi respinti fanno il triplo dei danni'], icon: '<path d="M8.300 3h7.400L21 8.300v7.400L15.700 21H8.300L3 15.700V8.300z"/><path d="M10 7.200h4l2.800 2.800v4L14 16.800h-4L7.200 14v-4z"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/>' },
  { id: 'tempesta', name: 'Tempesta', title: 'Il Canto del Tuono', color: '#ffe04a', eye: '#fff08a', cd: 12, cost: 2, desc: 'Tre fulmini cadono sui nemici più vicini.', ups: ['Cade un fulmine in più', 'I fulmini saltano su un secondo bersaglio'], icon: '<path d="M13 2 5 13.5h6L9.5 22 19 9.5h-6.5z"/>' },
  { id: 'titano', name: 'Titano', title: 'Il Passo di Basalto', color: '#ff9440', eye: '#ffb880', cd: 15, cost: 2, desc: 'Schianto al suolo: onde d’urto, rocce frantumate e colpi più forti per qualche secondo.', ups: ['Onde d’urto più lunghe', 'La forza dura il doppio'], icon: '<path d="M6 11V6.5a1.8 1.8 0 0 1 3.6 0V5a1.8 1.8 0 0 1 3.6 0v1.5a1.8 1.8 0 0 1 3.6 0V9a1.6 1.6 0 0 1 3.2 0v5c0 4-3 7-7 7s-7-2.5-7-6.5z"/><path d="M9.6 7v4M13.2 7v4M16.8 9v2"/>' },
  { id: 'prisma', name: 'Prisma', title: 'La Lente di Vittoria', color: '#8ff5ff', eye: '#c4fbff', cd: 14, cost: 2, desc: 'Un raggio continuo che attraversa tutto. In aria ti tiene sospeso.', ups: ['Il raggio dura di più', 'Il raggio è largo il doppio'], icon: '<path d="M8 4 2.5 14h11z"/><path d="M11 9.5 22 6M12 12l10-.5M13.5 14 22 17"/>' },
  { id: 'soglia', name: 'Soglia', title: 'L’Ultima Piega', color: '#8a92ff', eye: '#c0c6ff', cd: 8, cost: 1, desc: 'Attraversi lo spazio, muri compresi. Il portale lasciato indietro esplode.', ups: ['Arrivi più lontano', 'Anche l’arrivo esplode'], icon: '<ellipse cx="7" cy="12" rx="3.5" ry="8.5"/><ellipse cx="17.5" cy="12" rx="3" ry="6.5"/><path d="M10.5 12h4"/>' },
  { id: 'nastro', name: 'Nastro', title: 'Il Filo di Lùmina', color: '#ff5fae', eye: '#ff9fd0', cd: 7, cost: 1, desc: 'Un filo ti lancia verso ganci e nemici. Senza bersagli, ti scaglia in alto. Sui ganci non costa braci.', ups: ['Il filo è più lungo', 'All’impatto stordisce i nemici'], icon: '<path d="M3 20c6 0 3-7 8-8s4-6 9-8"/><path d="m16 3 5 1-1.5 5"/><circle cx="4" cy="20" r="1.6"/>' },
  { id: 'orbita', name: 'Orbita', title: 'Le Stelle Vaganti', color: '#ffd98a', eye: '#fff0c8', cd: 18, cost: 2, desc: 'Cinque sfere ti girano intorno e feriscono chi si avvicina. Ripeti per lanciarle.', ups: ['Due sfere in più', 'Le sfere lanciate esplodono'], icon: '<circle cx="12" cy="12" r="3.5"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/><circle cx="20" cy="7.5" r="1.8"/><circle cx="4" cy="16.5" r="1.8"/>' },
  { id: 'falcata', name: 'Falcata', title: 'Il Passo del Crepuscolo', color: '#d9648c', eye: '#f0a0bc', cd: 10, cost: 1, desc: 'Scatto invulnerabile che taglia cinque volte chi attraversi.', ups: ['Lo scatto è più lungo', 'Se elimini qualcuno, è subito pronta'], icon: '<path d="M2 17C8 16 16 12 22 4c-2 9-8 14-15 15"/><path d="M4 11c4 0 7-1 10-3M3 7c2 0 4-.5 6-1.5"/>' },
  { id: 'pistone', name: 'Pistone', title: 'La Morsa d’Acciaio', color: '#9fe6ff', eye: '#d0f4ff', cd: 14, cost: 2, desc: 'Un pugno a vapore devastante: spezza scudi e rocce e fa volare i nemici.', ups: ['Fa più danni', 'Il vapore brucia chi sta vicino'], icon: '<rect x="13" y="6.5" width="8" height="11" rx="2.5"/><path d="M13 10H7M13 14H7M3 8.5h4v7H3zM17 6.5v11"/>' },
  { id: 'ora', name: 'Ora Ferma', title: 'Il Secondo Sospeso', color: '#7ff0e6', eye: '#b8fff8', cd: 28, cost: 3, desc: 'Per cinque secondi il mondo rallenta. Tu no.', ups: ['Dura due secondi in più', 'Mentre il tempo è lento i colpi accendono il doppio delle braci'], icon: '<path d="M6 3h12M6 21h12M7.5 3c0 5 3.5 6 3.5 9s-3.5 4-3.5 9M16.5 3c0 5-3.5 6-3.5 9s3.5 4 3.5 9"/><path d="M9.5 19h5"/>' },
  { id: 'nova', name: 'Nova', title: 'La Fame del Vuoto', color: '#d58bff', eye: '#ecc8ff', cd: 28, cost: 3, desc: 'Risucchia tutto ciò che hai intorno, poi lo fa esplodere.', ups: ['Raggio più ampio', 'Recuperi vita per ogni nemico colpito'], icon: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5V7M12 17v4.5M2.5 12H7M17 12h4.5M5.3 5.3l3.2 3.2M15.5 15.5l3.2 3.2M18.7 5.3l-3.2 3.2M8.5 15.5l-3.2 3.2"/>' },
  { id: 'totale', name: 'Eclissi Totale', title: 'Le Dodici Voci', color: '#ffffff', eye: '#ffffff', cd: 0, cost: 0, desc: 'Sostituisce la Corona. Per otto secondi tutti i poteri sono pronti subito e ogni colpo richiama i dodici soli.', ups: ['Dura tre secondi in più', 'Mentre è attiva recuperi vita'], icon: '<circle cx="12" cy="12" r="5.5" fill="currentColor"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1"/>' },
];
export const powerById = (id: string) => POWERS.find((p) => p.id === id)!;
export interface Combo { a: string; b: string; name: string; desc: string }
/** Congiunzioni: due poteri lanciati a breve distanza l'uno dall'altro. Il secondo costa una brace in meno. */
export const COMBOS: Combo[] = [
  { a: 'tempesta', b: 'titano', name: 'Terremoto folgore', desc: 'I fulmini corrono lungo le onde d’urto.' },
  { a: 'egida', b: 'orbita', name: 'Bastione stellare', desc: 'Lo scudo scaglia un anello di sfere.' },
  { a: 'soglia', b: 'falcata', name: 'Mille soglie', desc: 'Appari accanto a ogni nemico e colpisci.' },
  { a: 'nastro', b: 'prisma', name: 'Filo incandescente', desc: 'Il raggio spazza tutto lo schermo.' },
  { a: 'nova', b: 'titano', name: 'Collasso', desc: 'Una seconda esplosione, più grande.' },
  { a: 'ora', b: 'tempesta', name: 'Istante fulmineo', desc: 'Un fulmine per ogni nemico, due volte.' },
  { a: 'pistone', b: 'prisma', name: 'Cannone a vapore', desc: 'Il pugno parte come un proiettile.' },
  { a: 'ora', b: 'falcata', name: 'Secondo rubato', desc: 'Falcata si ricarica tre volte.' },
  { a: 'egida', b: 'pistone', name: 'Ariete', desc: 'Lo scudo parte in carica.' },
  { a: 'nova', b: 'soglia', name: 'Buco nero', desc: 'Un vortice resta sul campo e trascina i nemici.' },
  { a: 'orbita', b: 'tempesta', name: 'Aurora', desc: 'Le sfere scaricano fulmini.' },
  { a: 'nastro', b: 'titano', name: 'Fionda', desc: 'Trascini i nemici e li schianti a terra.' },
];
export const comboOf = (a: string, b: string) => COMBOS.find((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
export const COMBO_WINDOW = 3;
/** Quattro potenziamenti, uno per ogni cosa che si fa in battaglia: resistere, colpire, usare i poteri, usarli più spesso. */
export interface Stat { id: string; name: string; desc: string; now: (l: number) => string }
export const STAT_MAX = 6;
/** Quante braci si possono tenere accese: una in più ogni due passi. */
export const embers = (l: number) => 4 + (l >> 1);
export const STATS: Stat[] = [
  { id: 'vita', name: 'Vita', desc: 'Reggi più colpi prima di cadere', now: (l) => `${100 + l * 20}` },
  { id: 'disco', name: 'Disco', desc: 'Ogni colpo del Disco fa più male', now: (l) => (l ? `+${l * 10}%` : 'base') },
  { id: 'poteri', name: 'Poteri', desc: 'I poteri rubati fanno più male', now: (l) => (l ? `+${l * 12}%` : 'base') },
  { id: 'braci', name: 'Braci', desc: 'Si riaccendono prima. Ogni due punti, una brace in più', now: (l) => (l ? `+${l * 10}%` : 'base') },
];
/** Il prezzo dipende solo dal passo: il primo di ogni potenziamento costa sempre uguale. */
export const STAT_COSTS = [100, 170, 260, 370, 490, 630];
/** Quanti potenziamenti sono pensati per ogni custode: due in più a ogni mondo. */
export const advised = (w: number) => 1 + w * 2;
export const POWER_COSTS = [160, 340];
