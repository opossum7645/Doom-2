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
  [[['g', 'C’è perfino una finestra. Non è una cella da nemici.'], ['r', 'Non siete miei nemici. Siete in custodia.']],
    [['g', 'Quella notte, alla porta, eri tu?'], ['r', 'Io e quattrocento persone.'], ['g', 'Mi dissero che era una trappola.'], ['r', 'Non lo era.']],
    [['g', 'Se quella cosa esiste davvero, voglio combatterla anch’io.'], ['r', 'Non ancora. Ma ne terrò conto.']]],
  [[['g', 'Non si canta, non si beve, non si combatte. Che razza di castello è?'], ['r', 'Uno dove si lavora.']],
    [['g', 'Dovevo venire ad aiutarti. Avevo di meglio da fare, o così credevo.'], ['r', 'Che cosa?'], ['g', 'Una festa.'], ['r', '…Almeno sei sincero.']],
    [['g', 'La prossima volta chiama forte. Io vengo.'], ['r', 'Chiamerò.']]],
  [[['g', 'QUI È TRANQUILLO.'], ['r', 'Era l’idea.']],
    [['g', 'ANCHE TU SEI ARRABBIATO. SI VEDE.'], ['r', 'Io so quando fermarmi.'], ['g', 'SICURO?']],
    [['g', 'SE C’È DA ROMPERE QUALCOSA, CHIAMAMI.'], ['r', 'Ci sarà.']]],
  [[['g', 'Ho trovato tre difetti in questa cella.'], ['r', 'Ne ho lasciati quattro.'], ['g', '…Dammi un minuto.']],
    [['g', 'Ho rifatto i tuoi calcoli sul sole. Mi secca dirlo, ma tornano.'], ['r', 'Lo so.'], ['g', 'Potevi almeno fingere un dubbio.']],
    [['g', 'Ti ho sistemato il guanto. Perdeva il due per cento.'], ['r', 'Non te l’avevo chiesto.'], ['g', 'Si chiama “prego”.'], ['r', 'Grazie.']]],
  [[['g', 'Lo spigolo di quella parete è storto. Non riesco a pensare ad altro.'], ['r', 'Puoi raddrizzarlo. La porta resta chiusa.']],
    [['g', 'Nei registri più antichi i soli sono tredici. Qualcuno ha cancellato l’ultimo.'], ['r', 'Chi?'], ['g', 'La calligrafia è la mia. Non ricordo di averlo fatto.']],
    [['g', 'Quei registri dovevo mostrarteli quando li chiedesti.'], ['r', 'Sì. Dovevi.']]],
  [[['g', 'Allora, che si fa qui la sera?'], ['r', 'Si dorme.'], ['g', 'Che allegria.']],
    [['g', 'Gli altri dicono che sei tremendo. Però la cena ce la porti tu.'], ['r', 'Le guardie sbagliano le porzioni.']],
    [['g', 'Se scappo è per dare una mano, eh. Te lo dico prima.'], ['r', 'Apprezzo il preavviso.']]],
  [[['g', 'Quanto resto qui?'], ['r', 'Finché non è finita.'], ['g', 'Non sono brava ad aspettare.']],
    [['g', 'Il tuo regno lo rivedo ancora, dall’alto. Era già tardi.'], ['r', 'Può darsi.'], ['g', 'Era tardi. L’ho ricalcolato ogni notte.']],
    [['g', 'Se apri questa porta, arrivo prima di chiunque altro.'], ['r', 'Lo so. Per questo si aprirà per prima.']]],
  [[['g', 'Hai raddoppiato i turni di guardia. Sei preoccupato.'], ['r', 'Sono prudente.'], ['g', 'Lo dicono tutti, quando sono preoccupati.']],
    [['g', 'Le tue lettere le lessi. Pensai che mentissi.'], ['r', 'Perché?'], ['g', 'Nessuno chiede aiuto con tanta educazione.']],
    [['g', 'Potevo uscire di qui la prima notte.'], ['r', 'Lo so.'], ['g', 'Allora sai anche perché sono rimasta.']]],
  [[['g', 'Branda dura. Va bene così.'], ['r', 'Se serve altro, chiedi.'], ['g', 'No.']],
    [['g', 'La chela me la misero dopo il naufragio. Nessuno mi chiese se la volevo.'], ['r', 'E da allora?'], ['g', 'Da allora faccio il mio turno.']],
    [['g', 'Ho seguito uomini peggiori di te.'], ['r', 'Non ti ho chiesto di seguirmi.'], ['g', 'Appunto. È per questo che lo farei.']]],
  [[['g', 'Questa conversazione l’abbiamo già fatta.'], ['r', 'Com’è andata?'], ['g', 'Male. Riproviamo un’altra sera.']],
    [['g', 'Posso tornare indietro di un’ora, non di anni. Per il tuo regno ci provai.'], ['r', 'Non me lo dicesti.'], ['g', 'Non era servito.']],
    [['g', 'Di solito, alla fine, perdi. Sei sempre da solo.'], ['r', 'E quando non lo sono?'], ['g', 'Non è mai successo.']]],
  [[['g', 'QUI NON C’È LUCE. BENE.'], ['r', 'Stai meglio?'], ['g', 'HO FAME. MA È LA MIA.']],
    [['g', 'QUELLA COSA PARLA. PROMETTE.'], ['r', 'A te che cosa promise?'], ['g', 'CHE NON AVREI PIÙ AVUTO FREDDO.']],
    [['g', 'QUANDO TI PARLA, NON ASCOLTARLA.'], ['r', 'Non ascolto quasi nessuno.'], ['g', 'LO SO. STAVOLTA SERVE.']]],
  [[['g', 'Gli altri non mi rivolgono la parola.'], ['r', 'Hai taciuto per mille anni. Dagli qualche giorno.']],
    [['g', 'Sapevo di averla dentro. Pensavo di poterla controllare.'], ['r', 'Anch’io ho sbagliato così, una volta.']],
    [['g', 'Hai fatto quello che toccava a me.'], ['r', 'Sì.'], ['g', 'Non sarà facile dirti grazie.'], ['r', 'Neanche sentirlo.']]],
];
/** Quando un custode non ha altro da dire. */
export const IDLE_TALK = ['Per ora non ho altro da dirti.', 'Prima la rivincita. Poi parliamo.', 'Ci siamo detti tutto.'];

/** All’inizio di ogni nuovo mondo l’ultimo prigioniero commenta la strada. Indice = mondo in cui si entra. */
export const VOICES: (Talk | null)[] = [null,
  [['g', 'Tamburante ti accoglierà ridendo. Non farti ingannare: picchia forte.'], ['r', 'Lo terrò a mente.']],
  [['g', 'Orogante non è cattivo. Vuole solo essere lasciato in pace.'], ['r', 'Non posso accontentarlo.']],
  [['g', 'LA DONNA DELLA FABBRICA PARLA TANTO.'], ['r', 'Allora parlerà da sola.']],
  [['g', 'Il Concilio si è svegliato: da qui in poi si aiutano fra loro. Gliel’avevo consigliato io.'], ['r', 'Un buon consiglio. Peccato per me.']],
  [['g', 'Nastria è la più giovane di noi. Vacci piano.'], ['r', 'Tornerà in piedi, come tutti voi.']],
  [['g', 'Cometa è veloce. Ma veloce davvero, eh. Buona fortuna!'], ['r', 'Guarderò dove atterra.']],
  [['g', 'Falena saprà che arrivi prima di te.'], ['r', 'Allora è inutile nascondersi.']],
  [['g', 'Morsa non vuole combattere. Lo farà lo stesso, e bene.'], ['r', 'Lo rispetto per questo.']],
  [['g', 'Clessidra ti farà vedere le cose due volte. Fidati della seconda.'], ['r', 'Ricevuto, Capitano.']],
  [['g', 'Mawra è stata la prima ad ammalarsi. Quello che cerchi è passato da lì.'], ['r', 'Allora siamo vicini.']],
  [['g', 'È LASSÙ. LO SENTO.'], ['r', 'Anch’io.']],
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
  { id: 'primo', name: 'Il primo', desc: 'Cattura il primo custode', need: 1, get: (s) => s.powers.length, prize: 80 },
  { id: 'sei', name: 'A metà strada', desc: 'Cattura sei custodi', need: 6, get: (s) => s.powers.length, prize: 250 },
  { id: 'dodici', name: 'Tutti e dodici', desc: 'Cattura tutti i custodi', need: 12, get: (s) => s.powers.length, prize: 600 },
  { id: 'cento', name: 'Strada libera', desc: 'Elimina 300 nemici', need: 300, get: (s) => s.tot.kills, prize: 150 },
  { id: 'mille', name: 'Esercito di uno', desc: 'Elimina 1500 nemici', need: 1500, get: (s) => s.tot.kills, prize: 500 },
  { id: 'serie', name: 'Senza respiro', desc: 'Fai una serie di 50 colpi', need: 50, get: (s) => s.tot.serie, prize: 200 },
  { id: 'penombra', name: 'Per un soffio', desc: 'Scatta all’ultimo istante 50 volte', need: 50, get: (s) => s.tot.perf, prize: 250 },
  { id: 'giudizio', name: 'Trenta Sentenze', desc: 'Esegui 30 Sentenze', need: 30, get: (s) => s.tot.judg, prize: 250 },
  { id: 'congiunzioni', name: 'Tutte le combinazioni', desc: 'Scopri le dodici Congiunzioni', need: 12, get: (s) => s.combos.length, prize: 400 },
  { id: 'frammenti', name: 'Collezionista', desc: 'Raccogli 36 frammenti', need: 36, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 300 },
  { id: 'tutti', name: 'Collezione completa', desc: 'Raccogli tutti i 72 frammenti', need: 72, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 700 },
  { id: 'editti', name: 'Incarichi svolti', desc: 'Completa 50 incarichi', need: 50, get: (s) => sum(s.edicts, (r) => r.filter(Boolean).length), prize: 400 },
  { id: 'zenit', name: 'Mano ferma', desc: 'Finisci 12 livelli con il voto Impeccabile', need: 12, get: (s) => sum(s.stages, (r) => (r.rank >= 3 ? 1 : 0)), prize: 350 },
  { id: 'parole', name: 'Buon ascoltatore', desc: 'Parla venti volte con i prigionieri', need: 20, get: (s) => s.talks.reduce((a: number, b: number) => a + b, 0), prize: 300 },
  { id: 'rivincite', name: 'Rivincite', desc: 'Vinci sei rivincite', need: 6, get: (s) => s.rematch.filter(Boolean).length, prize: 450 },
  { id: 'arena', name: 'Ondata dieci', desc: 'Arriva all’ondata 10 nell’Arena', need: 10, get: (s) => s.arena.best, prize: 300 },
  { id: 'arena2', name: 'Ondata venti', desc: 'Arriva all’ondata 20 nell’Arena', need: 20, get: (s) => s.arena.best, prize: 700 },
  { id: 'grado', name: 'Dodici gradi', desc: 'Raggiungi il grado più alto', need: 12, get: (s) => gradeOf(s), prize: 500 },
];

/** Favori dell’Arena: valgono fino alla fine della prova. */
export interface Boon { id: string; name: string; desc: string; max: number }
export const BOONS: Boon[] = [
  { id: 'lama', name: 'Bordo affilato', desc: '+20% danni dei colpi', max: 5 },
  { id: 'cura', name: 'Riposo', desc: 'Recupera metà della vita', max: 99 },
  { id: 'vita', name: 'Porcellana spessa', desc: '+30 vita massima', max: 4 },
  { id: 'fretta', name: 'Passo leggero', desc: 'Lo scatto si ricarica due volte più in fretta', max: 1 },
  { id: 'poteri', name: 'Eco dei custodi', desc: 'I poteri si ricaricano il 25% più in fretta', max: 3 },
  { id: 'sangue', name: 'Tregua breve', desc: 'Ogni nemico eliminato restituisce 3 di vita', max: 3 },
  { id: 'corona', name: 'Corona piena', desc: 'La Corona è subito piena e si carica più in fretta', max: 3 },
  { id: 'scoppio', name: 'Ultima luce', desc: 'I nemici eliminati esplodono', max: 1 },
  { id: 'disco', name: 'Disco gigante', desc: 'Il Disco lanciato è enorme e fa il doppio dei danni', max: 1 },
  { id: 'guscio', name: 'Scorza lunare', desc: 'Subisci il 15% di danni in meno', max: 3 },
  { id: 'fulmine', name: 'Parafulmine', desc: 'Ogni dieci colpi cade un fulmine', max: 2 },
  { id: 'energia', name: 'Pozzo profondo', desc: 'I colpi accendono le braci il 50% più in fretta', max: 2 },
];
