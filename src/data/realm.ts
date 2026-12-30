/** Il regno di Orvane: gradi della corona, custodi prigionieri, tributi, editti e imprese. */
export interface Grade { id: string; name: string; desc: string; how?: string }
/** Una regola sola: ogni mondo vale un grado, e lo si ottiene finendo il suo primo livello. Indice = mondo. */
export const GRADES: Grade[] = [
  { id: 'sole', name: 'Sole Nero', desc: 'La serie guadagna un quarto colpo: il Disco cresce e si abbatte su tutto ciò che hai davanti.', how: 'Colpo × 4' },
  { id: 'reciso', name: 'Passo reciso', desc: 'Colpisci durante lo scatto e attraversi i nemici tagliandoli.', how: 'Scatto + Colpo' },
  { id: 'alba', name: 'Alba nera', desc: 'Colpisci appena stacchi da terra: chi hai davanti sale in aria con te.', how: 'Salto + Colpo' },
  { id: 'ritorno', name: 'Disco affamato', desc: 'Il Disco lanciato è più grande e, tornando, trascina i nemici verso di te.', how: 'Tieni Colpo' },
  { id: 'cratere', name: 'Cometa nera', desc: 'Lo schianto dall’alto lascia due onde d’urto.', how: 'In aria: Giù + Colpo' },
  { id: 'scatto2', name: 'Doppio passo', desc: 'Puoi scattare due volte di fila.', how: 'Scatto, Scatto' },
  { id: 'giudice', name: 'Mano del giudice', desc: 'Ogni Sentenza ti restituisce un quarto della vita.' },
  { id: 'gemelli', name: 'Dischi gemelli', desc: 'Il lancio scaglia due Dischi.', how: 'Tieni Colpo' },
  { id: 'freddo', name: 'Quinta brace', desc: 'Puoi tenere accesa una brace in più.' },
  { id: 'eco', name: 'Ombra fedele', desc: 'La tua ombra ripete l’ultimo colpo della serie.', how: 'Colpo × 4' },
  { id: 'gravita', name: 'Sole pesante', desc: 'Il quarto colpo risucchia i nemici prima di cadere.', how: 'Colpo × 4' },
  { id: 'assoluto', name: 'Notte assoluta', desc: 'I tuoi colpi fanno il 20% di danni in più.' },
];
export const TITLES = ['Pretendente', 'Reggente', 'Re Eclisse', 'Notte assoluta'];
export const titleAt = (g: number) => TITLES[g >= 12 ? 3 : g >= 7 ? 2 : g >= 3 ? 1 : 0];
/** Il grado è il numero di mondi in cui si è finito il primo livello; chi arriva da un salvataggio vecchio non scende mai sotto il suo. */
export const gradeOf = (s: { stages: Record<number, unknown>; grade0: number }) => Math.max(s.grade0, GRADES.filter((_, w) => s.stages[w * 3]).length);

/** Il dono di ogni prigioniero: il primo quando lo catturi, la forma piena quando vinci la rivincita. */
export interface Tribute { name: string; desc: [string, string] }
export const TRIBUTES: Tribute[] = [
  { name: 'Cardine', desc: ['Subisci il 12% di danni in meno.', 'Subisci il 22% di danni in meno.'] },
  { name: 'Contrattempo', desc: ['L’ultimo colpo della serie chiama un fulmine.', 'L’ultimo colpo della serie chiama tre fulmini.'] },
  { name: 'Peso', desc: ['L’ultimo colpo della serie fa il 30% di danni in più.', 'L’ultimo colpo della serie fa il 60% di danni in più.'] },
  { name: 'Dinamo', desc: ['I colpi accendono le braci il 25% più in fretta.', 'I colpi accendono le braci il 50% più in fretta.'] },
  { name: 'Pagina di scorta', desc: ['Una volta per livello, un colpo mortale ti lascia in piedi.', 'Una volta per livello, un colpo mortale ti lascia in piedi con metà della vita.'] },
  { name: 'Terzo balzo', desc: ['Puoi saltare una terza volta in aria.', 'Tre salti, e il terzo ferisce chi sta sotto.'] },
  { name: 'Coda di cometa', desc: ['Lo scatto brucia chi attraversi.', 'Lo scatto brucia il doppio.'] },
  { name: 'Sete gentile', desc: ['Ogni nemico eliminato ti restituisce un po’ di vita.', 'Ogni nemico eliminato ti restituisce il doppio della vita.'] },
  { name: 'Ancora', desc: ['La guardia dei custodi si incrina il 25% più in fretta.', 'La guardia dei custodi si incrina il 50% più in fretta.'] },
  { name: 'Attimo in più', desc: ['Lo scatto all’ultimo istante riesce più facilmente.', 'Scatto all’ultimo istante più facile e mondo lento più a lungo.'] },
  { name: 'Ingordigia', desc: ['Il 30% di scintille in più, attirate da lontano.', 'Il 60% di scintille in più, attirate da lontano.'] },
  { name: 'Meriggio', desc: ['La Corona si carica il 35% più in fretta.', 'La Corona si carica il 70% più in fretta.'] },
];

/** Tre incontri per ogni prigioniero: alla cattura, due soli dopo, dopo la rivincita. g = custode, r = re. */
export type Talk = ['g' | 'r', string][];
export const TALKS: [Talk, Talk, Talk][] = [
  [[['g', 'Trecento anni di guardia, e il primo che passa sei tu.'], ['r', 'Non ero il primo che bussava.']],
    [['g', 'Quella notte sentii bussare. Avevo l’ordine di non aprire.'], ['r', 'Lo so.'], ['g', 'E mi tieni qui lo stesso, al sicuro?'], ['r', 'È la differenza fra me e un ordine.']],
    [['g', 'Se devo fare la guardia un’altra volta, la faccio alla tua porta.'], ['r', 'Accetto.']]],
  [[['g', 'Che silenzio. È una tortura?'], ['r', 'È la prima notte che ascolti. Dalle tempo.']],
    [['g', 'Quella notte suonai più forte, per coprire le voci.'], ['r', 'Quante ne ricordi?'], ['g', 'Tutte. Vuoi che le suoni?'], ['r', 'Quando avrò finito. Allora sì.']],
    [['g', 'Ho scritto un tempo nuovo. Quattro battute, come i tuoi passi.'], ['r', 'Suonalo solo se vinco.']]],
  [[['g', 'CELLA PICCOLA. MA SI DORME BENE.'], ['r', 'L’ho fatta sulle tue misure.']],
    [['g', 'PERCHÉ NON MI SVEGLIASTI, ALLORA?'], ['r', 'Ci provai. Avevo una voce sola.']],
    [['g', 'LA PROSSIMA VOLTA CHIAMA. IO MI ALZO.'], ['r', 'È una promessa?'], ['g', 'LE MONTAGNE NON PROMETTONO. RESTANO.']]],
  [[['g', 'Undici modi per uscire da qui. Nove funzionano.'], ['r', 'E sei ancora seduta.'], ['g', 'Sono curiosa. È il mio difetto peggiore.']],
    [['g', 'Ho rifatto i conti. Il tuo sole non era malato. Era abitato.'], ['r', 'Ti è servita una cella per crederlo.']],
    [['g', 'Ti ho costruito una cosa. Non dire grazie.'], ['r', 'Non lo dirò. Ma la userò.']]],
  [[['g', 'Una cella senza angoli. Per uno come me è un’offesa.'], ['r', 'Ti ho lasciato la carta.']],
    [['g', 'I libri più vecchi parlano di dodici soli. E di una tredicesima luce, cancellata.'], ['r', 'Da chi?'], ['g', 'Da noi. Per non averne paura.']],
    [['g', 'Ho scritto la tua pagina. L’ultima riga è bianca.'], ['r', 'Lasciala così.']]],
  [[['g', 'Niente pubblico. È questa la punizione?'], ['r', 'Ci sono io.'], ['g', 'Tu non applaudi mai.']],
    [['g', 'Ho camminato sul raggio della cella. Regge.'], ['r', 'L’ho fatto reggere.']],
    [['g', 'Sai perché rido? Se smetto, guardo giù.'], ['r', 'Guarda pure. Non ti lascio cadere.']]],
  [[['g', 'Non ero mai stata ferma. Si sente tutto.'], ['r', 'È per questo che correvi.']],
    [['g', 'Il tuo mondo era bianco. Mi dissi che era neve.'], ['r', 'Era cenere.'], ['g', 'Lo sapevo.']],
    [['g', 'La prossima volta che passo, mi fermo.'], ['r', 'Ti terrò un posto.']]],
  [[['g', 'Che buio educato. L’hai scelto tu?'], ['r', 'Per te ho scelto il migliore.']],
    [['g', 'La tua terza lettera finiva così: «Se non potete venire, almeno rispondete».'], ['r', 'Ricordo che cosa scrissi.'], ['g', 'E io ricordo di non averlo fatto.']],
    [['g', 'Ti ho risposto. Una parola: «Vengo».'], ['r', 'Arriva tardi. La conservo lo stesso.']]],
  [[['g', 'Bella cella. Manca il vento.'], ['r', 'Ti farò avere una finestra.']],
    [['g', 'Quarant’anni ad aspettare che il mare mi chiedesse scusa.'], ['r', 'Il mare non chiede scusa. Nemmeno io.'], ['g', 'Ah! Per questo mi vai a genio.']],
    [['g', 'Se c’è da salpare, so ancora tenere un timone.'], ['r', 'Tieniti pronto, Capitano.']]],
  [[['g', 'Sapevo che mi avresti dato la cella con la vista.'], ['r', 'Allora sai anche che non è gentilezza.'], ['g', 'Sapevo che avresti detto così.']],
    [['g', 'Vidi bruciare il tuo regno cent’anni prima. Tacqui per non spaventarti.'], ['r', 'Avrei preferito la paura. In tempo.']],
    [['g', 'In un domani solo tu vinci. E lì non sei solo.'], ['r', 'Quale?'], ['g', 'Quello in cui apri le celle.']]],
  [[['g', 'NON HO FAME. COSA FACCIO, ADESSO?'], ['r', 'Quello che vuoi. All’inizio è strano.']],
    [['g', 'ENTRÒ COME UNA LUCE. DISSE: HAI FREDDO, MANGIA.'], ['r', 'Che voce aveva?'], ['g', 'LA MIA.']],
    [['g', 'SE TORNA, LA MANGIO IO.'], ['r', 'Mettiti in fila.']]],
  [[['g', 'Mi tieni in mezzo agli altri. Senza trono.'], ['r', 'Prova a parlarci.']],
    [['g', 'La portavo dentro e la chiamavo mezzogiorno.'], ['r', 'Perché non lo dicesti?'], ['g', 'Ero il primo dei dodici. Il primo non sbaglia.'], ['r', 'Conosco quel peso.']],
    [['g', 'Quando scenderà, apri le celle. Non te lo ordino.'], ['r', 'Allora potrei farlo.']]],
];
/** Quando un custode non ha altro da dire. */
export const IDLE_TALK = ['Torna quando avrai spento altri soli.', 'Dammi la rivincita. Poi parleremo.', 'Ci siamo detti tutto. Vai, Re.'];

/** All’inizio di ogni nuovo mondo l’ultimo prigioniero commenta la strada. Indice = mondo in cui si entra. */
export const VOICES: (Talk | null)[] = [null,
  [['g', 'Tamburante vide tutto dalla sua torre. Chiedigli di quella notte.'], ['r', 'Prima spengo il suo sole. Poi ascolto.']],
  [['g', 'Laggiù dorme Orogante. È il più buono di noi, sai?'], ['r', 'Allora cadrà in fretta e si rialzerà intero.']],
  [['g', 'LA DONNA DELLA FABBRICA SA CONTARE. ATTENTO.'], ['r', 'Contare non è capire.']],
  [['g', 'Il Concilio ha cambiato la legge, caro. Da oggi si aiutano fra loro.'], ['r', 'Finalmente qualcuno ha imparato come si fa.']],
  [['g', 'Nastria ride sempre. È il suo modo di non guardare giù.'], ['r', 'Le toglierò il filo, non il sorriso.']],
  [['g', 'Cometa ripassa ogni settant’anni. Stavolta la fermi tu?'], ['r', 'Stavolta mi deve una risposta.']],
  [['g', 'Falena non è crudele. Ha paura della luce.'], ['r', 'Fa bene. Dovreste averne tutti.']],
  [['g', 'Il Capitano ti chiamerà ragazzo. Lasciaglielo credere.'], ['r', 'Lo sono stato. Durò poco.']],
  [['g', 'La vecchia del deserto sa già come finisce. Non farti dire niente.'], ['r', 'Ho smesso di chiedere il futuro. Lo decido.']],
  [['g', 'Mawra fu la prima. Il primo sole in cui quella cosa entrò.'], ['r', 'Allora non vado a punirla. Vado a liberarla.']],
  [['g', 'LASSÙ C’È LEI. DIETRO LA LUCE. MI RICORDA.'], ['r', 'Anch’io la ricordo.']],
];

/** Incarichi: tre obiettivi facoltativi per ogni livello e per ogni duello. */
export interface Stats { hits: number; time: number; serie: number; perf: number; fin: number; disc: number; air: number; cast: number; judg: number; repel: number; kills: number; stop: number }
export interface Edict { text: string; ok: (s: Stats) => boolean; now: (s: Stats) => string }
const E = {
  hits: (n: number): Edict => ({ text: `Subisci al massimo ${n} colpi`, ok: (s) => s.hits <= n, now: (s) => `${s.hits}` }),
  time: (n: number): Edict => ({ text: `Finisci entro ${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`, ok: (s) => s.time <= n, now: (s) => `${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')}` }),
  serie: (n: number): Edict => ({ text: `Fai una serie di ${n} colpi`, ok: (s) => s.serie >= n, now: (s) => `${s.serie}` }),
  perf: (n: number): Edict => ({ text: `Scatta all’ultimo istante ${n} volt${n > 1 ? 'e' : 'a'}`, ok: (s) => s.perf >= n, now: (s) => `${s.perf}` }),
  fin: (n: number): Edict => ({ text: `Elimina ${n} nemici con l’ultimo colpo della serie`, ok: (s) => s.fin >= n, now: (s) => `${s.fin}` }),
  disc: (n: number): Edict => ({ text: `Elimina ${n} nemici lanciando il Disco`, ok: (s) => s.disc >= n, now: (s) => `${s.disc}` }),
  air: (n: number): Edict => ({ text: `Elimina ${n} nemici mentre sei in aria`, ok: (s) => s.air >= n, now: (s) => `${s.air}` }),
  cast: (n: number): Edict => ({ text: `Usa i poteri ${n} volte`, ok: (s) => s.cast >= n, now: (s) => `${s.cast}` }),
  noCast: (): Edict => ({ text: 'Vinci senza usare poteri', ok: (s) => s.cast === 0, now: (s) => (s.cast ? `${s.cast} usati` : 'sì') }),
  judg: (n: number): Edict => ({ text: n > 1 ? `Esegui la Sentenza ${n} volte` : 'Esegui una Sentenza', ok: (s) => s.judg >= n, now: (s) => `${s.judg}` }),
  stop: (n: number): Edict => ({ text: n > 1 ? `Interrompi ${n} attacchi col segno d’oro` : 'Interrompi un attacco col segno d’oro', ok: (s) => s.stop >= n, now: (s) => `${s.stop}` }),
  repel: (): Edict => ({ text: 'Respingi un custode accorso in aiuto', ok: (s) => s.repel > 0, now: (s) => `${s.repel}` }),
};
export function edicts(stage: number): Edict[] {
  const w = Math.floor(stage / 3), k = stage % 3;
  if (k === 2) return [E.stop(w < 3 ? 1 : 2), E.hits(w < 4 ? 5 : 6), w > 2 && w % 3 === 0 ? E.repel() : w % 3 === 1 ? E.noCast() : w % 3 === 2 ? E.perf(2) : E.judg(1)];
  const pool = [E.serie(12 + w * 2), E.air(3 + Math.floor(w / 3)), E.disc(3 + Math.floor(w / 3)), E.fin(5 + Math.floor(w / 2)), ...(w ? [E.cast(3 + (w >> 1))] : []), E.perf(2 + Math.floor(w / 4))], i = stage * 5 + k * 2;
  return stage === 0 ? [E.serie(8), E.disc(2), E.hits(8)] : [pool[i % pool.length], pool[(i + 1 + (stage % 3)) % pool.length], E.hits(w < 4 ? 6 : 8)];
}

/** Imprese: traguardi di tutta la campagna. */
export interface Feat { id: string; name: string; desc: string; need: number; get: (s: any) => number; prize: number }
const sum = (o: Record<string, any>, f: (v: any) => number) => Object.values(o ?? {}).reduce((a: number, v) => a + f(v), 0);
export const FEATS: Feat[] = [
  { id: 'primo', name: 'Una cella occupata', desc: 'Cattura il primo custode', need: 1, get: (s) => s.powers.length, prize: 80 },
  { id: 'sei', name: 'Mezza notte', desc: 'Cattura sei custodi', need: 6, get: (s) => s.powers.length, prize: 250 },
  { id: 'dodici', name: 'Notte fonda', desc: 'Cattura tutti i custodi', need: 12, get: (s) => s.powers.length, prize: 600 },
  { id: 'cento', name: 'Spazzare la strada', desc: 'Elimina 300 nemici', need: 300, get: (s) => s.tot.kills, prize: 150 },
  { id: 'mille', name: 'La strada è pulita', desc: 'Elimina 1500 nemici', need: 1500, get: (s) => s.tot.kills, prize: 500 },
  { id: 'serie', name: 'Senza respiro', desc: 'Fai una serie di 50 colpi', need: 50, get: (s) => s.tot.serie, prize: 200 },
  { id: 'penombra', name: 'Dove la luce non arriva', desc: 'Scatta all’ultimo istante 50 volte', need: 50, get: (s) => s.tot.perf, prize: 250 },
  { id: 'giudizio', name: 'Udienza finita', desc: 'Esegui 30 Sentenze', need: 30, get: (s) => s.tot.judg, prize: 250 },
  { id: 'congiunzioni', name: 'Tutte le parole', desc: 'Scopri le dodici Congiunzioni', need: 12, get: (s) => s.combos.length, prize: 400 },
  { id: 'frammenti', name: 'Cocci di luce', desc: 'Raccogli 36 frammenti', need: 36, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 300 },
  { id: 'tutti', name: 'Nemmeno una briciola', desc: 'Raccogli tutti i 72 frammenti', need: 72, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 700 },
  { id: 'editti', name: 'La mia parola è legge', desc: 'Completa 50 incarichi', need: 50, get: (s) => sum(s.edicts, (r) => r.filter(Boolean).length), prize: 400 },
  { id: 'zenit', name: 'Mano ferma', desc: 'Finisci 12 livelli con il voto Impeccabile', need: 12, get: (s) => sum(s.stages, (r) => (r.rank >= 3 ? 1 : 0)), prize: 350 },
  { id: 'parole', name: 'Visite serali', desc: 'Parla venti volte con i prigionieri', need: 20, get: (s) => s.talks.reduce((a: number, b: number) => a + b, 0), prize: 300 },
  { id: 'rivincite', name: 'Una seconda opinione', desc: 'Vinci sei rivincite', need: 6, get: (s) => s.rematch.filter(Boolean).length, prize: 450 },
  { id: 'arena', name: 'Notte lunga', desc: 'Arriva all’ondata 10 nell’Arena', need: 10, get: (s) => s.arena.best, prize: 300 },
  { id: 'arena2', name: 'Notte senza fine', desc: 'Arriva all’ondata 20 nell’Arena', need: 20, get: (s) => s.arena.best, prize: 700 },
  { id: 'grado', name: 'Dodici gradi', desc: 'Raggiungi il grado più alto', need: 12, get: (s) => gradeOf(s), prize: 500 },
];

/** Favori dell’Arena: valgono fino alla fine della prova. */
export interface Boon { id: string; name: string; desc: string; max: number }
export const BOONS: Boon[] = [
  { id: 'lama', name: 'Bordo affilato', desc: '+20% danni dei colpi', max: 5 },
  { id: 'cura', name: 'Un’ora di sonno', desc: 'Recupera metà della vita', max: 99 },
  { id: 'vita', name: 'Porcellana spessa', desc: '+30 vita massima', max: 4 },
  { id: 'fretta', name: 'Passo leggero', desc: 'Lo scatto si ricarica due volte più in fretta', max: 1 },
  { id: 'poteri', name: 'Eco dei custodi', desc: 'I poteri si ricaricano il 25% più in fretta', max: 3 },
  { id: 'sangue', name: 'Tregua breve', desc: 'Ogni nemico eliminato restituisce 3 di vita', max: 3 },
  { id: 'corona', name: 'Corona piena', desc: 'La Corona è subito piena e si carica più in fretta', max: 3 },
  { id: 'scoppio', name: 'Ultima luce', desc: 'I nemici eliminati esplodono', max: 1 },
  { id: 'disco', name: 'Disco gigante', desc: 'Il Disco lanciato è enorme e fa il doppio dei danni', max: 1 },
  { id: 'guscio', name: 'Scorza lunare', desc: 'Subisci il 15% di danni in meno', max: 3 },
  { id: 'fulmine', name: 'Cielo irritato', desc: 'Ogni dieci colpi cade un fulmine', max: 2 },
  { id: 'energia', name: 'Pozzo profondo', desc: 'I colpi accendono le braci il 50% più in fretta', max: 2 },
];
