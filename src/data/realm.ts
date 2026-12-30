/** Il regno di Orvane: gradi della corona, anime dei custodi, doni e imprese. */
export interface Grade { id: string; name: string; desc: string; how?: string }
/** Una regola sola: ogni mondo vale un grado, e lo si ottiene finendo il suo primo livello. Indice = mondo. */
export const GRADES: Grade[] = [
  { id: 'sole', name: 'Sole Nero', desc: 'La serie guadagna un quarto colpo: il Disco cresce e si abbatte su chi hai davanti.', how: 'Colpo × 4' },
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
  { id: 'assoluto', name: 'Notte assoluta', desc: 'Colpi e poteri fanno il 20% di danni in più.' },
];
export const TITLES = ['Pretendente', 'Reggente', 'Re Eclisse', 'Notte assoluta'];
export const titleAt = (g: number) => TITLES[g >= 12 ? 3 : g >= 7 ? 2 : g >= 3 ? 1 : 0];
/** Il grado è il numero di mondi in cui si è finito il primo livello; chi arriva da un salvataggio vecchio non scende mai sotto il suo. */
export const gradeOf = (s: { stages: Record<number, unknown>; grade0: number }) => Math.max(s.grade0, GRADES.filter((_, w) => s.stages[w * 3]).length);

/** Il dono di ogni anima: il primo quando la prendi, la forma piena quando batti il custode una seconda volta. */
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
  { name: 'Ancora', desc: ['Superata la prova di un custode, il suo velo resta giù due secondi in più.', 'Superata la prova di un custode, il suo velo resta giù quattro secondi in più.'] },
  { name: 'Attimo in più', desc: ['Lo scatto all’ultimo istante riesce più facilmente.', 'Scatto all’ultimo istante più facile e mondo lento più a lungo.'] },
  { name: 'Ingordigia', desc: ['Il 30% di scintille in più, attirate da lontano.', 'Il 60% di scintille in più, attirate da lontano.'] },
  { name: 'Meriggio', desc: ['La Corona si carica il 35% più in fretta.', 'La Corona si carica il 70% più in fretta.'] },
];

/** Tre incontri con ogni anima: quando la prendi, due soli dopo, dopo la seconda vittoria. g = custode, r = re. */
export type Talk = ['g' | 'r', string][];
export const TALKS: [Talk, Talk, Talk][] = [
  [[['g', 'Non sento più il peso dello scudo. Né la stanchezza.'], ['r', 'Il tuo corpo dorme sotto il tuo sole. Qui c’è solo quello che sei.']],
    [['g', 'Quella notte, alla porta, eri tu?'], ['r', 'Io e quattrocento persone.'], ['g', 'Mi dissero che era una trappola.'], ['r', 'Non lo era.'], ['g', 'Dovevo aprire lo stesso.']],
    [['g', 'Se quella cosa esiste davvero, voglio combatterla anch’io.'], ['r', 'Non ancora. Ma ne terrò conto.']]],
  [[['g', 'Niente canti, niente vino, niente duelli. Che razza di aldilà è?'], ['r', 'Non è un aldilà. È una lanterna, e qui si aspetta.']],
    [['g', 'Dovevo venire ad aiutarti. Avevo di meglio da fare, o così credevo.'], ['r', 'Che cosa?'], ['g', 'Una festa.'], ['r', '…Almeno sei sincero.']],
    [['g', 'La prossima volta chiama forte. Io vengo.'], ['r', 'Chiamerò.']]],
  [[['g', 'QUI È TRANQUILLO.'], ['r', 'Era l’idea.']],
    [['g', 'Il gigante dorme. Sono quello che sta dentro di lui.'], ['r', 'Allora parliamo, finché dorme.'], ['g', 'Tu porti una maschera. Io porto lui.']],
    [['g', 'SE C’È DA ROMPERE QUALCOSA, CHIAMAMI.'], ['r', 'Ci sarà.']]],
  [[['g', 'Ho trovato tre difetti in questa lanterna.'], ['r', 'Ne ho lasciati quattro.'], ['g', '…Dammi un minuto.']],
    [['g', 'Ho rifatto i tuoi calcoli sul sole. Mi secca dirlo, ma tornano.'], ['r', 'Lo so.'], ['g', 'Potevi almeno fingere un dubbio.']],
    [['g', 'Ti ho sistemato il guanto. Perdeva il due per cento.'], ['r', 'Non te l’avevo chiesto.'], ['g', 'Si chiama “prego”.'], ['r', 'Grazie.']]],
  [[['g', 'Una lanterna d’anima. Magia proibita da mille anni. Dove l’hai imparata?'], ['r', 'Nei libri che tu tenevi chiusi.']],
    [['g', 'Nei registri più antichi i soli sono tredici. Qualcuno ha cancellato l’ultimo.'], ['r', 'Chi?'], ['g', 'La calligrafia è la mia. Non ricordo di averlo fatto.']],
    [['g', 'Quei registri dovevo mostrarteli quando li chiedesti.'], ['r', 'Sì. Dovevi.']]],
  [[['g', 'Allora, che si fa qui dentro la sera?'], ['r', 'Si riposa.'], ['g', 'Che allegria.']],
    [['g', 'Gli altri dicono che sei tremendo. Però ogni sera passi a vedere come stiamo.'], ['r', 'Controllo le lanterne.']],
    [['g', 'Quando ci liberi, io do una mano. Te lo dico prima.'], ['r', 'Apprezzo il preavviso.']]],
  [[['g', 'Quanto resto qui?'], ['r', 'Finché non è finita.'], ['g', 'Non sono brava ad aspettare.']],
    [['g', 'Il tuo regno lo rivedo ancora, dall’alto. Era già tardi.'], ['r', 'Può darsi.'], ['g', 'Era tardi. L’ho ricalcolato ogni notte.']],
    [['g', 'Quando apri questa lanterna, arrivo prima di chiunque altro.'], ['r', 'Lo so. Per questo si aprirà per prima.']]],
  [[['g', 'Controlli le lanterne tre volte a notte. Sei preoccupato.'], ['r', 'Sono prudente.'], ['g', 'Lo dicono tutti, quando sono preoccupati.']],
    [['g', 'Le tue lettere le lessi. Pensai che mentissi.'], ['r', 'Perché?'], ['g', 'Nessuno chiede aiuto con tanta educazione.']],
    [['g', 'Quando mi hai presa, potevo resisterti.'], ['r', 'Lo so.'], ['g', 'Allora sai anche perché non l’ho fatto.']]],
  [[['g', 'Silenzio. Era tanto che non lo sentivo.'], ['r', 'Se serve altro, chiedi.'], ['g', 'No.']],
    [['g', 'La chela me la misero dopo il naufragio. Poi mi diedero ordini che non ricordo di aver eseguito.'], ['r', 'E da allora?'], ['g', 'Da allora non dimentico più niente.']],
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
/** Che cosa risponde il re a chi cade, mentre ne prende l'anima. Indice = mondo. */
export const SOUL_REPLY = ['No. Ma è una risposta onesta. Vieni: con me sarai al sicuro.', 'Hai combattuto bene. Ora riposa.', 'Dormi, gigante. Nessuno ti disturberà.', 'Da molto vicino.', 'Erano utili. In disordine, ma utili. Vieni.', 'Spaziosa, e calda. Vieni.', 'Lo so. Vieni.', 'Se ho torto, ne risponderò. Vieni.', 'Riposa, Capitano. Qui nessuno ti dà ordini.', 'Una mi basta.', 'Dimmi che aspetto aveva. Poi riposa.', 'Mi preparo da anni.'];
/** Quando un custode non ha altro da dire. */
export const IDLE_TALK = ['Per ora non ho altro da dirti.', 'Sfidami di nuovo. Poi parliamo.', 'Ci siamo detti tutto.'];

/** All’inizio di ogni nuovo mondo l’ultima anima presa commenta la strada. Indice = mondo in cui si entra. */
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

/** Conteggi di una partita: servono alle imprese e al riepilogo. */
export interface Stats { hits: number; time: number; serie: number; perf: number; fin: number; disc: number; air: number; cast: number; judg: number; repel: number; kills: number; stop: number }

/** Imprese: traguardi di tutta la campagna. */
export interface Feat { id: string; name: string; desc: string; need: number; get: (s: any) => number; prize: number }
const sum = (o: Record<string, any>, f: (v: any) => number) => Object.values(o ?? {}).reduce((a: number, v) => a + f(v), 0);
export const FEATS: Feat[] = [
  { id: 'primo', name: 'La prima anima', desc: 'Prendi l’anima del primo custode', need: 1, get: (s) => s.powers.length, prize: 80 },
  { id: 'sei', name: 'A metà strada', desc: 'Prendi sei anime', need: 6, get: (s) => s.powers.length, prize: 250 },
  { id: 'dodici', name: 'Tutti e dodici', desc: 'Prendi tutte le dodici anime', need: 12, get: (s) => s.powers.length, prize: 600 },
  { id: 'cento', name: 'Strada libera', desc: 'Elimina 300 nemici', need: 300, get: (s) => s.tot.kills, prize: 150 },
  { id: 'mille', name: 'Esercito di uno', desc: 'Elimina 1500 nemici', need: 1500, get: (s) => s.tot.kills, prize: 500 },
  { id: 'serie', name: 'Senza respiro', desc: 'Fai una serie di 50 colpi', need: 50, get: (s) => s.tot.serie, prize: 200 },
  { id: 'penombra', name: 'Per un soffio', desc: 'Scatta all’ultimo istante 50 volte', need: 50, get: (s) => s.tot.perf, prize: 250 },
  { id: 'giudizio', name: 'Trenta Sentenze', desc: 'Esegui 30 Sentenze', need: 30, get: (s) => s.tot.judg, prize: 250 },
  { id: 'congiunzioni', name: 'Tutte le combinazioni', desc: 'Scopri le dodici Congiunzioni', need: 12, get: (s) => s.combos.length, prize: 400 },
  { id: 'frammenti', name: 'Collezionista', desc: 'Raccogli 36 frammenti', need: 36, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 300 },
  { id: 'tutti', name: 'Collezione completa', desc: 'Raccogli tutti i 72 frammenti', need: 72, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 700 },
  { id: 'zenit', name: 'Mano ferma', desc: 'Finisci 12 livelli con il voto Impeccabile', need: 12, get: (s) => sum(s.stages, (r) => (r.rank >= 3 ? 1 : 0)), prize: 350 },
  { id: 'parole', name: 'Buon ascoltatore', desc: 'Parla venti volte con le anime', need: 20, get: (s) => s.talks.reduce((a: number, b: number) => a + b, 0), prize: 300 },
  { id: 'rivincite', name: 'Due volte', desc: 'Batti una seconda volta sei custodi', need: 6, get: (s) => s.rematch.filter(Boolean).length, prize: 450 },
  { id: 'grado', name: 'Dodici gradi', desc: 'Raggiungi il grado più alto', need: 12, get: (s) => gradeOf(s), prize: 500 },
];
