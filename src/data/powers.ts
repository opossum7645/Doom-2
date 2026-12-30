export interface PowerDef { id: string; name: string; title: string; color: string; cd: number; cost: number; desc: string; ups: [string, string]; icon: string; eye: string; mark?: string }
/** Un potere per custode, nello stesso ordine dei mondi. */
export const POWERS: PowerDef[] = [
  { id: 'egida', mark: 'accende per un attimo la porta e respinge i proiettili.', name: 'Egida', title: 'La Porta d’Avorio', color: '#ff8a5c', eye: '#ffb08a', cd: 10, cost: 1, desc: 'Una porta di luce blocca i colpi, li rispedisce indietro e sbalza chi la tocca.', ups: ['Dura un secondo in più', 'I colpi respinti fanno il triplo dei danni'], icon: '<path d="M5 21V10a7 7 0 0 1 14 0v11z"/><path d="M9.5 21V11a2.5 2.5 0 0 1 5 0v10M5 15h14"/>' },
  { id: 'tempesta', mark: 'chiama un fulmine sul bersaglio.', name: 'Tempesta', title: 'Bacchetta del Direttore', color: '#ffe04a', eye: '#fff08a', cd: 7, cost: 2, desc: 'Tre fulmini cadono sui nemici più vicini. Se non ce ne sono, aprono la strada.', ups: ['Cade un fulmine in più', 'I fulmini saltano su un secondo bersaglio'], icon: '<path d="M13 2 5 13.5h6L9.5 22 19 9.5h-6.5z"/>' },
  { id: 'titano', mark: 'fa partire due piccole onde d’urto.', name: 'Titano', title: 'Il Peso della Montagna', color: '#ffb03a', eye: '#ffc870', cd: 8, cost: 2, desc: 'Schianto al suolo: onde d’urto, rocce frantumate e colpi più forti per qualche secondo.', ups: ['Onde d’urto più lunghe', 'La forza dura il doppio'], icon: '<path d="M6 11V6.5a1.8 1.8 0 0 1 3.6 0V5a1.8 1.8 0 0 1 3.6 0v1.5a1.8 1.8 0 0 1 3.6 0V9a1.6 1.6 0 0 1 3.2 0v5c0 4-3 7-7 7s-7-2.5-7-6.5z"/><path d="M9.6 7v4M13.2 7v4M16.8 9v2"/>' },
  { id: 'prisma', mark: 'prosegue in un raggio sottile che trapassa la fila.', name: 'Prisma', title: 'La Lente di Volterra', color: '#8ff5ff', eye: '#c4fbff', cd: 8, cost: 2, desc: 'Un raggio continuo che attraversa tutto. In aria ti tiene sospeso.', ups: ['Il raggio dura di più', 'Il raggio è largo il doppio'], icon: '<path d="M8 4 2.5 14h11z"/><path d="M11 9.5 22 6M12 12l10-.5M13.5 14 22 17"/>' },
  { id: 'soglia', mark: 'viene ripetuto da un’eco che esce da un portale.', name: 'Soglia', title: 'La Pagina Strappata', color: '#ff6a50', eye: '#ff9d8a', cd: 4, cost: 1, desc: 'Attraversi lo spazio, muri compresi. Il portale lasciato indietro esplode.', ups: ['Arrivi più lontano', 'Anche l’arrivo esplode'], icon: '<ellipse cx="7" cy="12" rx="3.5" ry="8.5"/><ellipse cx="17.5" cy="12" rx="3" ry="6.5"/><path d="M10.5 12h4"/>' },
  { id: 'nastro', mark: 'trascina il nemico davanti a te e lo blocca.', name: 'Nastro', title: 'Il Filo della Funambola', color: '#ff5fae', eye: '#ff9fd0', cd: 3, cost: 1, desc: 'Un nastro ti lancia verso ganci e nemici. Senza bersagli, ti scaglia in alto. Sui ganci non costa braci.', ups: ['Il nastro è più lungo', 'All’impatto stordisce i nemici'], icon: '<path d="M3 20c6 0 3-7 8-8s4-6 9-8"/><path d="m16 3 5 1-1.5 5"/><circle cx="4" cy="20" r="1.6"/>' },
  { id: 'orbita', mark: 'libera due lune che inseguono i nemici.', name: 'Orbita', title: 'Le Cinque Lune', color: '#ffe9b0', eye: '#fff4d4', cd: 11, cost: 2, desc: 'Cinque sfere ti girano intorno e feriscono chi si avvicina. Ripeti per lanciarle.', ups: ['Due sfere in più', 'Le sfere lanciate esplodono'], icon: '<circle cx="12" cy="12" r="3.5"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/><circle cx="20" cy="7.5" r="1.8"/><circle cx="4" cy="16.5" r="1.8"/>' },
  { id: 'falcata', mark: 'aggiunge tre tagli rapidissimi.', name: 'Falcata', title: 'Il Passo della Falena', color: '#ffb649', eye: '#ffd08a', cd: 5, cost: 1, desc: 'Scatto invulnerabile che taglia cinque volte chi attraversi.', ups: ['Lo scatto è più lungo', 'Se elimini qualcuno, è subito pronta'], icon: '<path d="M2 17C8 16 16 12 22 4c-2 9-8 14-15 15"/><path d="M4 11c4 0 7-1 10-3M3 7c2 0 4-.5 6-1.5"/>' },
  { id: 'pistone', mark: 'scaraventa via il nemico e incrina la guardia dei custodi.', name: 'Pistone', title: 'La Chela del Capitano', color: '#9fe6ff', eye: '#d0f4ff', cd: 8, cost: 2, desc: 'Un pugno a vapore devastante: spezza scudi e rocce e fa volare i nemici.', ups: ['Fa più danni', 'Il vapore brucia chi sta vicino'], icon: '<rect x="13" y="6.5" width="8" height="11" rx="2.5"/><path d="M13 10H7M13 14H7M3 8.5h4v7H3zM17 6.5v11"/>' },
  { id: 'ora', mark: 'ferma il nemico per un secondo.', name: 'Ora Ferma', title: 'Il Granello Mancante', color: '#7ff0e6', eye: '#b8fff8', cd: 20, cost: 3, desc: 'Per quattro secondi il mondo rallenta. Tu no.', ups: ['Dura due secondi in più', 'Mentre il tempo è lento i colpi accendono il doppio delle braci'], icon: '<path d="M6 3h12M6 21h12M7.5 3c0 5 3.5 6 3.5 9s-3.5 4-3.5 9M16.5 3c0 5-3.5 6-3.5 9s3.5 4 3.5 9"/><path d="M9.5 19h5"/>' },
  { id: 'nova', mark: 'risucchia i vicini e scoppia.', name: 'Nova', title: 'La Fame di Mawra', color: '#e24bff', eye: '#f0a0ff', cd: 18, cost: 3, desc: 'Risucchia tutto ciò che hai intorno, poi lo fa esplodere.', ups: ['Raggio più ampio', 'Recuperi vita per ogni nemico colpito'], icon: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5V7M12 17v4.5M2.5 12H7M17 12h4.5M5.3 5.3l3.2 3.2M15.5 15.5l3.2 3.2M18.7 5.3l-3.2 3.2M8.5 15.5l-3.2 3.2"/>' },
  { id: 'totale', name: 'Eclissi Totale', title: 'La Corona Completa', color: '#ffffff', eye: '#ffffff', cd: 0, cost: 0, desc: 'Sostituisce la Corona. Per otto secondi tutti i poteri sono pronti subito e ogni colpo richiama i dodici soli.', ups: ['Dura tre secondi in più', 'Mentre è attiva recuperi vita'], icon: '<circle cx="12" cy="12" r="5.5" fill="currentColor"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1"/>' },
];
export const powerById = (id: string) => POWERS.find((p) => p.id === id)!;
export interface Combo { a: string; b: string; name: string; desc: string }
/** Congiunzioni: due poteri lanciati a breve distanza l'uno dall'altro. Il secondo costa una brace in meno. */
export const COMBOS: Combo[] = [
  { a: 'tempesta', b: 'titano', name: 'Terremoto folgore', desc: 'I fulmini corrono lungo le onde d’urto.' },
  { a: 'egida', b: 'orbita', name: 'Bastione stellare', desc: 'La porta scaglia un anello di sfere.' },
  { a: 'soglia', b: 'falcata', name: 'Mille soglie', desc: 'Appari accanto a ogni nemico e colpisci.' },
  { a: 'nastro', b: 'prisma', name: 'Filo incandescente', desc: 'Il raggio spazza tutto lo schermo.' },
  { a: 'nova', b: 'titano', name: 'Collasso', desc: 'Una seconda esplosione, più grande.' },
  { a: 'ora', b: 'tempesta', name: 'Istante fulmineo', desc: 'Un fulmine per ogni nemico, due volte.' },
  { a: 'pistone', b: 'prisma', name: 'Cannone a vapore', desc: 'Il pugno parte come un proiettile.' },
  { a: 'ora', b: 'falcata', name: 'Secondo rubato', desc: 'Falcata si ricarica tre volte.' },
  { a: 'egida', b: 'pistone', name: 'Ariete', desc: 'La porta parte in carica.' },
  { a: 'nova', b: 'soglia', name: 'Buco nero', desc: 'Un vortice resta sul campo e trascina i nemici.' },
  { a: 'orbita', b: 'tempesta', name: 'Aurora', desc: 'Le sfere scaricano fulmini.' },
  { a: 'nastro', b: 'titano', name: 'Fionda', desc: 'Trascini i nemici e li schianti a terra.' },
];
export const comboOf = (a: string, b: string) => COMBOS.find((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
export const COMBO_WINDOW = 3;
/** Le sei statistiche di Orvane. Ogni punto vale sempre lo stesso: nessun conto da fare. */
export interface Stat { id: string; name: string; step: string; now: (l: number) => string }
export const STAT_MAX = 10;
const pc = (v: number) => (v ? `+${Math.round(v)}%` : '0%');
export const STATS: Stat[] = [
  { id: 'vita', name: 'Vita', step: '+12 vita massima', now: (l) => `${100 + l * 12}` },
  { id: 'forza', name: 'Forza', step: '+6% danni dei colpi', now: (l) => pc(l * 6) },
  { id: 'arte', name: 'Dominio', step: '+6% danni dei poteri', now: (l) => pc(l * 6) },
  { id: 'difesa', name: 'Difesa', step: '−3% danni subiti', now: (l) => (l ? `−${l * 3}%` : '0%') },
  { id: 'energia', name: 'Braci', step: 'Si riaccendono prima. Una in più ai punti 4 e 8', now: (l) => `${pc(l * 6)}` },
  { id: 'corona', name: 'Corona', step: '+8% carica della Corona', now: (l) => pc(l * 8) },
];
/** Prezzo unico: conta solo il livello di Orvane, non la statistica scelta. */
export const levelCost = (level: number) => Math.round((45 + (level - 1) * 6.5) / 5) * 5;
/** Livello a cui è pensato ogni custode: quattro in più a ogni mondo. */
export const advised = (w: number) => 3 + w * 4;
export const POWER_COSTS = [160, 340];
