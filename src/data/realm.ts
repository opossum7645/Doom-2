/** Il regno del Vespro: gradi della corona, anime dei custodi, doni e imprese. */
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
export const TITLES = ['Pretendente', 'Reggente', 'Sovrano del Vespro', 'Notte assoluta'];
export const titleAt = (g: number) => TITLES[g >= 12 ? 3 : g >= 7 ? 2 : g >= 3 ? 1 : 0];
/** Il grado è il numero di mondi in cui si è finito il primo livello; chi arriva da un salvataggio vecchio non scende mai sotto il suo. */
export const gradeOf = (s: { stages: Record<number, unknown>; grade0: number }) => Math.max(s.grade0, GRADES.filter((_, w) => s.stages[w * 3]).length);

/** Il dono di ogni anima: il primo quando la prendi, la forma piena quando batti il custode una seconda volta. */
export interface Tribute { name: string; desc: [string, string] }
export const TRIBUTES: Tribute[] = [
  { name: 'Bordo d’avorio', desc: ['Subisci il 12% di danni in meno.', 'Subisci il 22% di danni in meno.'] },
  { name: 'Ritornello', desc: ['L’ultimo colpo della serie chiama un fulmine.', 'L’ultimo colpo della serie chiama tre fulmini.'] },
  { name: 'Pugno di basalto', desc: ['L’ultimo colpo della serie fa il 30% di danni in più.', 'L’ultimo colpo della serie fa il 60% di danni in più.'] },
  { name: 'Caldaia', desc: ['I colpi accendono le braci il 25% più in fretta.', 'I colpi accendono le braci il 50% più in fretta.'] },
  { name: 'Foglio di scorta', desc: ['Una volta per livello, un colpo mortale ti lascia in piedi.', 'Una volta per livello, un colpo mortale ti lascia in piedi con metà della vita.'] },
  { name: 'Filo in più', desc: ['Puoi saltare una terza volta in aria.', 'Tre salti, e il terzo ferisce chi sta sotto.'] },
  { name: 'Scia di stelle', desc: ['Lo scatto brucia chi attraversi.', 'Lo scatto brucia il doppio.'] },
  { name: 'Passo silenzioso', desc: ['Ogni nemico eliminato ti restituisce un po’ di vita.', 'Ogni nemico eliminato ti restituisce il doppio della vita.'] },
  { name: 'Ancora', desc: ['Superata la prova di un custode, il suo velo resta giù due secondi in più.', 'Superata la prova di un custode, il suo velo resta giù quattro secondi in più.'] },
  { name: 'Attimo in più', desc: ['Lo scatto all’ultimo istante riesce più facilmente.', 'Scatto all’ultimo istante più facile e mondo lento più a lungo.'] },
  { name: 'Riscossione', desc: ['Il 30% di scintille in più, attirate da lontano.', 'Il 60% di scintille in più, attirate da lontano.'] },
  { name: 'Coro', desc: ['La Corona si carica il 35% più in fretta.', 'La Corona si carica il 70% più in fretta.'] },
];

/** Tre incontri con ogni anima: quando la prendi, due soli dopo, dopo la seconda vittoria. g = custode, r = re. */
export type Talk = ['g' | 'r', string][];
export const TALKS: [Talk, Talk, Talk][] = [
  [[['g', 'Il tuo castello è freddo. La mia gente chi la protegge, adesso?'], ['r', 'Io. Meglio di prima.']],
    [['g', 'Hai lasciato guardie alla porta di casa mia. Perché?'], ['r', 'Ti avevo detto che la città sarebbe rimasta in piedi.'], ['g', 'Non me l’aspettavo.'], ['r', 'Mantengo quello che dico.']],
    [['g', 'Quando sbagli, chi te lo dice?'], ['r', 'Nessuno.'], ['g', 'È questo che mi preoccupa.']]],
  [[['g', 'Una lanterna! Io, in una lanterna! Che ballata orrenda.'], ['r', 'Nessuno ti chiede di cantarla.']],
    [['g', 'Ridi mai, sovrano?'], ['r', 'Una volta.'], ['g', 'E com’è andata?'], ['r', 'È finita.']],
    [['g', 'Mi hai battuto due volte. La terza la voglio con il vento a favore!'], ['r', 'Il vento lo decido io.'], ['g', 'Ah! Vedremo.']]],
  [[['g', 'Piccolo, qui.'], ['r', 'È quello che serve.'], ['g', 'Fuori ho paura di rompere tutto. Qui no.']],
    [['g', 'Perché hai la faccia chiusa?'], ['r', 'Perché così nessuno la legge.'], ['g', 'Io leggo lo stesso. Sei stanco.']],
    [['g', 'La gola. I fiori nella roccia. Ci sono ancora?'], ['r', 'Ci sono.'], ['g', 'Grazie. Detto bene?'], ['r', 'Detto bene.']]],
  [[['g', 'Ho trovato tre difetti in questa lanterna.'], ['r', 'Ne ho lasciati quattro.'], ['g', '…Dammi un minuto.']],
    [['g', 'Con i tuoi numeri i dodici soli dovrebbero durare di più. I conti tornano. Odio quando tornano.'], ['r', 'Imparerai a sopportarlo.']],
    [['g', 'Ti ho sistemato il guanto. Perdeva il due per cento.'], ['r', 'Non te l’avevo chiesto.'], ['g', 'Si chiama “prego”.']]],
  [[['g', 'Una stanza senza pieghe. Riposante, in un certo senso.'], ['r', 'Non è fatta per riposare.']],
    [['g', 'Un foglio piegato una volta sola non è più forte. È solo più piccolo.'], ['r', 'Parli di me.'], ['g', 'Parlo di un foglio.']],
    [['g', 'Vuoi sapere com’è finita, l’ultima volta che qualcuno ci ha provato?'], ['r', 'Lo so già.'], ['g', 'Allora sai anche che era uno prudente.']]],
  [[['g', 'Ok, niente appigli. Niente fili. Tutto bene. Benissimo.'], ['r', 'Parli più in fretta quando hai paura.'], ['g', 'Parlo sempre in fretta!']],
    [['g', 'Gli altri come stanno? Tutti, dico.'], ['r', 'Sono interi.'], ['g', 'Allora sto bene anch’io.']],
    [['g', 'Se cadi tu, chi ti prende?'], ['r', 'Non cado.'], ['g', 'Lo dicono tutti. Per questo metto le reti.']]],
  [[['g', 'Quanto tempo resterò qui?'], ['r', 'Quanto serve.'], ['g', 'Non so stare ferma.']],
    [['g', 'Ho attraversato il cielo da sola per anni. È strano: qui si sentono gli altri.'], ['r', 'Ti dà fastidio?'], ['g', 'No. È questo che è strano.']],
    [['g', 'Hai dodici voci intorno e parli solo con te stesso.'], ['r', 'È una conversazione ordinata.'], ['g', 'È una conversazione triste.']]],
  [[['g', 'Tre passi, una pausa, tre passi. Giri le lanterne sempre così.'], ['r', 'E tu le conti sempre così.']],
    [['g', 'Potevi spegnerci. Hai preferito tenerci.'], ['r', 'Uno strumento spento non serve.'], ['g', 'Certo. Uno strumento.']],
    [['g', 'Oggi hai lasciato la porta socchiusa.'], ['r', 'L’ho voluto io.'], ['g', 'Lo so. Ti ho visto decidere.']]],
  [[['g', 'Asciutto. Meglio di molte cabine.'], ['r', 'È tutto?'], ['g', 'Sì.']],
    [['g', 'Ho avuto un comandante come te. Sempre un piano.'], ['r', 'E?'], ['g', 'Il piano era buono. Noi eravamo di meno, dopo.']],
    [['g', 'Ti cigola il ginocchio destro.'], ['r', 'No.'], ['g', 'Olio. Due gocce. Non lo dico a nessuno.']]],
  [[['g', 'Ho misurato la lanterna: quattro passi per tre! Cioè, i miei passi.'], ['r', 'Sono contento per te.']],
    [['g', 'Se torno indietro di un secondo, qui, è uguale a prima. Che noia!'], ['r', 'Si chiama stabilità.'], ['g', 'Si chiama noia.']],
    [['g', 'Ho visto un domani in cui ci ascolti.'], ['r', 'E com’era?'], ['g', 'Rumoroso! Però durava di più.']]],
  [[['g', 'Qui non arriva luce. Non devo prendere nulla.'], ['r', 'Ti ho tolto il compito.'], ['g', 'Mi hai tolto la fame. È un’altra cosa.']],
    [['g', 'Anch’io volevo correggere tutto.'], ['r', 'Tu consumavi. Io ordino.'], ['g', 'All’inizio usavo la tua parola.']],
    [['g', 'Quando avrai tutto, conta ciò che resta.'], ['r', 'Resterà l’ordine.'], ['g', 'Conta comunque.']]],
  [[['g', 'Noi siamo… chi parla? Ah. Uno solo. Che silenzio.'], ['r', 'Abituati.']],
    [['g', 'Fu un sovrano a unirci. Prudente. Paziente. Convinto.'], ['r', 'Non era me.'], ['g', 'Non lo era. Aveva solo le tue ragioni.']],
    [['g', 'La crepa cominciò così: una voce disse di no.'], ['r', 'E poi?'], ['g', 'Lui non la ascoltò.']]],
];
/** Che cosa risponde il re a chi cade, mentre ne prende l'anima. Indice = mondo. */
export const SOUL_REPLY = ['Resterà in piedi. Hai la mia parola.', 'Una strofa in meno. Vieni.', 'Non romperò niente. Riposa.', 'Uno basta sempre.', 'Lo so. Ma il foglio ora è mio.', 'Tutti. Ho aspettato che fossero fuori.', 'Ora non più.', '…Vieni.', 'Gli operai possono andare. Tu resti con me.', 'Io ne avevo due.', 'Riposa, sovrana. Il conto passa a me.', 'Ora tacete.'];
/** Quando un custode non ha altro da dire. */
export const IDLE_TALK = ['Per ora non ho altro da dirti.', 'Battimi un’altra volta, poi parliamo.', 'Ci siamo detti tutto.'];

/** All’inizio di ogni nuovo mondo l’ultima anima presa commenta la strada. Indice = mondo in cui si entra. */
export const VOICES: (Talk | null)[] = [null,
  [['g', 'Brontar ti accoglierà ridendo. Poi picchierà sul serio.'], ['r', 'Come chiunque abbia paura.']],
  [['g', 'Gravorn è buono. Se si arrabbia, è perché lo hai spaventato.'], ['r', 'Lo terrò a mente.']],
  [['g', 'La signora dei motori parla tanto. Pensa ancora di più.'], ['r', 'Allora le darò poco tempo.']],
  [['g', 'Ormai si aiutano fra loro. L’ho proposto io, prima di finire qui.'], ['r', 'Buona idea. Li troverò tutti insieme.']],
  [['g', 'Lùmina guarderà prima la gente, poi te.'], ['r', 'È lì che la colpirò.'], ['g', 'Sì. Lo temevo.']],
  [['g', 'Asteria è velocissima! Però arriva sempre un attimo dopo. Non dirglielo.'], ['r', 'Lo sa già.']],
  [['g', 'Velmira non l’ho mai vista arrivare. E io vedo tutto, da lassù.'], ['r', 'Allora arriverò prima io.']],
  [['g', 'Mordek non si sposta. Ti conviene spostare quello che ha intorno.'], ['r', 'Un buon consiglio.'], ['g', 'Un consiglio e basta.']],
  [['g', 'La ragazza dei secondi corre troppo. Aspettala dove si ferma.'], ['r', 'Ricevuto.']],
  [['g', 'Voragha era una di noi! Poi ha cominciato a voler sistemare tutto.'], ['r', 'Capita ai mediocri.'], ['g', 'Mh. Certo.']],
  [['g', 'Lassù c’è chi ha già fatto la tua strada.'], ['r', 'Fino a dove?'], ['g', 'Fino in fondo.']],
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
